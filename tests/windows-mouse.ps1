# Only for a fresh, disposable Windows runner. This test takes control of its mouse.
if ($env:GITHUB_ACTIONS -ne 'true' -or !$env:RUNNER_TEMP -or (Test-Path "$env:RUNNER_TEMP\Meadow")) {throw 'Expected an empty test location in Actions'}
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes,System.Windows.Forms
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class Pointer {
 [DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y);
 [DllImport("user32.dll")] public static extern void mouse_event(uint flags,uint x,uint y,uint data,UIntPtr info);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hwnd);
}
'@
$app=Start-Process "$env:LOCALAPPDATA\GUOI\guoi.exe" -PassThru
Start-Sleep -Seconds 6
$app.Refresh()
$window=[System.Windows.Automation.AutomationElement]::FromHandle($app.MainWindowHandle)
[Pointer]::SetForegroundWindow($app.MainWindowHandle)
function Locate([string]$name) {
 $cond=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::NameProperty,$name)
 for ($i=0;$i -lt 24;$i++) {
  $el=$window.FindFirst([System.Windows.Automation.TreeScope]::Descendants,$cond)
  if ($el) {return $el}
  if ($name -eq "Meadow") { $el=$window.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition) | Where-Object { $_.Current.Name -like "Meadow *" } | Select-Object -First 1; if ($el){return $el} }
  Start-Sleep -Milliseconds 250
 }
 $window.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition) | ForEach-Object { Write-Host $_.Current.Name }
 throw "Not found: $name"
}
function Hit([string]$name){
 $b=(Locate $name).Current.BoundingRectangle
 $x=[int]($b.Left+$b.Width/2);$y=[int]($b.Top+$b.Height/2)
 $ok=[Pointer]::SetCursorPos($x,$y)
 Write-Host "Mouse $name $x $y $ok"
 Start-Sleep -Milliseconds 150
 [Pointer]::mouse_event(2,0,0,0,[UIntPtr]::Zero)
 [Pointer]::mouse_event(4,0,0,0,[UIntPtr]::Zero)
 Start-Sleep -Milliseconds 500
}
Hit 'Minimize'
Start-Sleep -Seconds 1
$pattern = $window.GetCurrentPattern([System.Windows.Automation.WindowPattern]::Pattern)
if ($pattern.Current.WindowVisualState -ne 'Minimized') { throw 'Window did not minimize' }
$pattern.SetWindowVisualState([System.Windows.Automation.WindowVisualState]::Normal)
[Pointer]::SetForegroundWindow($app.MainWindowHandle)
Start-Sleep -Seconds 1
Write-Host 'PASS minimize and restore'
Hit 'Maximize or restore'
Hit 'Plugins'
Hit 'Remove'
Hit 'Install plugin'
Start-Sleep -Seconds 3
$null=Locate 'Remove'
Hit 'Close dialog'
Write-Host 'PASS GitHub plugin reinstall'
Hit 'Settings (Ctrl + ,)'
Hit 'Reduce motion'
Hit 'Close dialog'
Hit 'Switch theme'
Hit 'Switch theme'
Hit 'Plant a flower'
Hit 'First steps'
Hit 'Close dialog'
Hit 'New project'
[System.Windows.Forms.SendKeys]::SendWait('Meadow')
Hit 'Choose location'
Start-Sleep -Seconds 1
[System.Windows.Forms.SendKeys]::SendWait($env:RUNNER_TEMP)
Start-Sleep -Milliseconds 400
$desktop=[System.Windows.Automation.AutomationElement]::RootElement
$main=$window
$window=$desktop
Hit 'Select Folder'
$window=$main
Hit 'New file (Ctrl + N)'
[System.Windows.Forms.SendKeys]::SendWait('hello.md')
Hit 'Create'
Start-Sleep -Seconds 1
[System.Windows.Forms.SendKeys]::SendWait('A quiet morning')
Hit 'Save'
if ((Get-Content "$env:RUNNER_TEMP\Meadow\hello.md") -ne 'A quiet morning') {throw 'Content mismatch'}
Write-Host 'PASS saved text'
Hit 'Quiet mode'
Hit 'Plant a flower'
Hit 'Leave quiet mode'
Write-Host 'PASS quiet mode and garden'
[System.IO.File]::WriteAllText("$env:RUNNER_TEMP\Meadow\hello.md",'The meadow is quiet')
Hit 'Refresh'
$null=Locate 'The meadow is quiet'
Write-Host 'PASS refreshed file'
Hit 'Close file'
Hit 'hello.md'
Hit 'Close file'
Hit 'New file (Ctrl + N)'
[System.Windows.Forms.SendKeys]::SendWait('constructor')
Hit 'Create'
$null=Locate 'Close file'
Write-Host 'PASS plain file named constructor'
Hit 'Close file'
Hit 'Changes'
Hit 'History'
Hit 'Branches'
Hit 'Project hub'
Hit 'Meadow'
Hit 'hello.md'
$null=Locate 'The meadow is quiet'
Write-Host 'PASS reopened from recent'
Hit 'Close'
if (!$app.WaitForExit(5500)) {throw 'Close failed'}
Write-Host 'PASS exit'
