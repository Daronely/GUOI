# Only for a fresh, disposable Windows runner. This test takes control of its mouse.
if ($env:GITHUB_ACTIONS -ne 'true' -or !$env:RUNNER_TEMP -or (Test-Path "$env:RUNNER_TEMP\Meadow")) {throw 'Expected an empty test location in Actions'}
Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes,System.Windows.Forms
Add-Type @'
using System;
using System.Runtime.InteropServices;
public class Pointer {
 [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hwnd);
 [DllImport("user32.dll")] public static extern bool ShowWindowAsync(IntPtr hwnd,int cmd);
 [DllImport("user32.dll")] public static extern IntPtr SendMessageW(IntPtr hwnd,uint msg,UIntPtr slot,IntPtr data);
 [DllImport("user32.dll")] public static extern bool SetCursorPos(int x,int y);
 [DllImport("user32.dll")] public static extern void mouse_event(uint flags,uint x,uint y,uint data,UIntPtr info);
 [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hwnd);
}
'@
if($env:GITHUB_ACTIONS -eq 'true'){
 $testLink=Join-Path ([Environment]::GetFolderPath("DesktopDirectory")) "GUOI-Test.lnk"
 $linkShell=New-Object -ComObject WScript.Shell
 $link=$linkShell.CreateShortcut($testLink)
 $link.TargetPath="$env:LOCALAPPDATA\GUOI\guoi.exe"
 $link.Save()
}
$app=Start-Process "$env:LOCALAPPDATA\GUOI\guoi.exe" -PassThru
Start-Sleep -Seconds 6
$app.Refresh()
$window=[System.Windows.Automation.AutomationElement]::FromHandle($app.MainWindowHandle)
[Pointer]::SetForegroundWindow($app.MainWindowHandle)
function Locate([string]$name, [int]$tries=24) {
 $cond=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::NameProperty,$name)
 for ($i=0;$i -lt $tries;$i++) {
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
function Capture([string]$name){
  if (!$env:GUOI_CAPTURE_DIR) { return }
  $box=$window.Current.BoundingRectangle
  $image=[System.Drawing.Bitmap]::new([int]$box.Width,[int]$box.Height)
  $graphics=[System.Drawing.Graphics]::FromImage($image)
  try {
    $graphics.CopyFromScreen([int]$box.Left,[int]$box.Top,0,0,$image.Size)
    $image.Save((Join-Path $env:GUOI_CAPTURE_DIR "$name.png"),[System.Drawing.Imaging.ImageFormat]::Png)
  } finally {
    $graphics.Dispose()
    $image.Dispose()
  }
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
Hit 'Always on top'
if (!$pattern.Current.IsTopmost) {throw 'Pin failed'}
Hit 'Always on top'
if ($pattern.Current.IsTopmost) {throw 'Unpin failed'}
Write-Host 'PASS pin and unpin'
Capture 'tour'
Hit 'Next'
Hit 'Next'
Hit 'Next'
Hit 'Next'
Hit 'Next'
Hit 'Create character'
$before=[Pointer]::SendMessageW($app.MainWindowHandle,127,[UIntPtr]::Zero,[IntPtr]::Zero)
Hit 'Random name'
Hit 'Next Hat'
Hit 'Next Eyes'
Hit 'Next Outfit'
Capture 'designer'
Hit 'Save character'
Start-Sleep -Seconds 1
$small=[Pointer]::SendMessageW($app.MainWindowHandle,127,[UIntPtr]::Zero,[IntPtr]::Zero)
$big=[Pointer]::SendMessageW($app.MainWindowHandle,127,[UIntPtr]1,[IntPtr]::Zero)
if ($small -eq [IntPtr]::Zero -or $small -eq $before -or $small -ne $big) {throw "Window icons mismatch ($before,$small,$big)"}
Write-Host 'PASS tour, companion and both Windows icon sizes'
if($testLink){
 for($attempt=0;$attempt -lt 35;$attempt++){
  Start-Sleep -Milliseconds 300
  $ico=$linkShell.CreateShortcut($testLink).IconLocation.Split(',')[0]
  if($ico -and (Test-Path -LiteralPath $ico)){break}
 }
 if(!$ico -or !(Test-Path -LiteralPath $ico) -or $ico -notlike '*portraits*.ico'){throw 'Missing character shortcut'}
 Write-Host 'PASS custom desktop shortcut'
}
Capture 'home'
Hit 'Music'
$clip = Join-Path $env:RUNNER_TEMP 'GUOI-listening.wav'
$size = 16000 * 45
$pcm = [IO.BinaryWriter]::new([IO.File]::Create($clip))
try {
    $pcm.Write([Text.Encoding]::ASCII.GetBytes("RIFF"))
    $pcm.Write([int]($size+36))
    $pcm.Write([Text.Encoding]::ASCII.GetBytes("WAVEfmt "))
    $pcm.Write([int]16)
    $pcm.Write([int16]1)
    $pcm.Write([int16]1)
    $pcm.Write([int]8000)
    $pcm.Write([int]16000)
    $pcm.Write([int16]2)
    $pcm.Write([int16]16)
    $pcm.Write([Text.Encoding]::ASCII.GetBytes("data"))
    $pcm.Write([int]$size)
    $pcm.Write([byte[]]::new($size))
} finally { $pcm.Dispose() }
Hit 'Add music'
Start-Sleep -Milliseconds 950
[System.Windows.Forms.SendKeys]::SendWait($clip)
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
$null=Locate 'Play GUOI-listening' 45
Hit 'Play track'
$null=Locate 'Pause track'
Hit 'Favorite GUOI-listening'
Capture 'music'
Hit 'Pause track'
Hit 'Remove GUOI-listening'
$null=Locate 'Add music'
Write-Host 'PASS Windows music file picker, silent WAV, play, favorite, pause and remove'
Hit 'Notes'
Hit 'New note'
Hit 'Note title'
[System.Windows.Forms.SendKeys]::SendWait("Meadow note")
Hit 'Note body'
[System.Windows.Forms.SendKeys]::SendWait("Water the herbs")
Capture 'notes'
Hit 'Make widget'
Hit 'Widget settings'
Hit 'Lagoon theme'
Hit 'Large'
Capture 'widgetSettings'
Hit 'Library'
Hit 'Connect to Notes'
Capture 'widgets'
Hit 'Meadow note'
$mainFrame=$window
$desktop=[System.Windows.Automation.AutomationElement]::RootElement
$widgetName=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::NameProperty,'GUOI · Note')
for ($i=0;$i -lt 30;$i++) {
 $frame=$desktop.FindFirst([System.Windows.Automation.TreeScope]::Children,$widgetName)
 if($frame){break}
 Start-Sleep -Milliseconds 300
}
if(!$frame){throw 'No independent widget'}
$window=$frame
$null=Locate 'Water the herbs'
if($frame.Current.BoundingRectangle.Width -lt 430){throw 'Large widget preference ignored'}
if($frame.GetCurrentPattern([System.Windows.Automation.TransformPattern]::Pattern).Current.CanResize){throw 'Widget allows edge resizing'}
Write-Host 'PASS widget theme, fixed size and native large window'
$window=$mainFrame
[Pointer]::SetForegroundWindow($app.MainWindowHandle)
Start-Sleep -Milliseconds 500
Hit 'Widget settings'
Hit 'Compact'
Start-Sleep -Milliseconds 500
if($frame.Current.BoundingRectangle.Width -gt 350){throw 'Live widget resize failed'}
Hit 'Large'
Start-Sleep -Milliseconds 500
if($frame.Current.BoundingRectangle.Width -lt 430){throw 'Widget did not grow'}
Write-Host 'PASS live widget resizing from Preferences'
$window=$frame
[Pointer]::SetForegroundWindow([IntPtr]$frame.Current.NativeWindowHandle)
Start-Sleep -Milliseconds 400
Hit 'Pin widget'
if (!$frame.GetCurrentPattern([System.Windows.Automation.WindowPattern]::Pattern).Current.IsTopmost){throw 'Widget pin failed'}
Capture 'widget'
$window=$mainFrame
[Pointer]::SetForegroundWindow($app.MainWindowHandle)
Start-Sleep -Milliseconds 300
[System.Windows.Forms.SendKeys]::SendWait('%6')
$search=Locate 'Search notes'
$search.SetFocus()
[System.Windows.Forms.SendKeys]::SendWait('missing entry')
$null=Locate 'No matches'
$window=$frame
Hit 'Edit source note'
$window=$mainFrame
$null=Locate 'Note body'
Capture 'sourceNote'
Write-Host 'PASS widget source overrides a stale note filter'
$window=$frame
Hit 'Close widget'
$window=$mainFrame
Write-Host 'PASS desktop note, separate window and pin'
Hit 'Editor'
$null=Locate 'Editor plugins'
Capture 'editorStart'
Hit 'Tool setup'
Capture 'toolSetup'
Hit 'Close dialog'
Hit 'GUOI home'
Write-Host 'PASS standalone Editor and setup'
Hit 'Labs'
Capture 'labs'
Hit 'My character'
Capture 'chat'
Hit 'Close dialog'
Hit 'Project Hub'
Capture 'hub'
Hit 'Shortcuts'
Capture 'shortcuts'
Hit 'Close dialog'
Hit 'Plugins'
Hit 'Find plugins'
$null=Locate 'Catalogue refreshed.'
Capture 'plugins'
Hit 'Install Pets'
Hit 'Disable'
Hit 'Enable'
Hit 'Check for updates Pets'
$null=Locate 'Pets is up to date.'
Hit 'Remove Pets'
Hit 'Install Pets'
$null=Locate 'Remove Pets'
Hit 'Install Prism'
$null=Locate 'Remove Prism'
Capture 'installedPlugins'
Hit "Search plugins"
[System.Windows.Forms.SendKeys]::SendWait("python")
Hit "Install Python"
$null=Locate 'Remove Python'
Hit 'Close dialog'
Write-Host 'PASS GitHub plugin reinstall'
Hit 'Settings (Ctrl + ,)'
Capture 'settings'
$reg='HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
if (!(Get-ItemPropertyValue $reg GUOI)) {throw 'Startup not registered'}
Hit 'Start with Windows'
if ((Get-Item $reg).GetValueNames() -contains 'GUOI') {throw 'Startup still registered'}
Write-Host 'PASS startup registration and removal'
Hit 'Check for updates'
$null=Locate 'GUOI is up to date'
Write-Host 'PASS signed release check'
Hit 'Settings (Ctrl + ,)'
Hit 'Reduce motion'
Hit 'Close dialog'
Hit 'Switch theme'
Capture 'day'
Hit 'Switch theme'
Hit 'Plant a flower'
Hit 'First steps'
Capture 'firstSteps'
Hit 'Close dialog'
Hit 'New project'
[System.Windows.Forms.SendKeys]::SendWait('Meadow')
Hit 'Choose location'
$desktop=[System.Windows.Automation.AutomationElement]::RootElement
$main=$window
$window=$desktop
# Wait for the native picker and navigate its address bar explicitly.
# A slow dialog can otherwise consume the path in the previous control.
$null=Locate 'Select Folder' 100
Start-Sleep -Milliseconds 750
[System.Windows.Forms.SendKeys]::SendWait('^l')
Start-Sleep -Milliseconds 400
[System.Windows.Forms.SendKeys]::SendWait($env:RUNNER_TEMP)
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
Start-Sleep -Seconds 2
Hit 'Select Folder'
$window=$main
$null=Locate 'New file (Ctrl + N)'
Capture 'workspace'
if (!(Test-Path "$env:RUNNER_TEMP/Meadow" -PathType Container)) {throw 'Native dialog did not select the test directory'}
Hit 'New folder'
[System.Windows.Forms.SendKeys]::SendWait('notes')
Hit 'Create'
Hit 'notes'
Hit 'Parent folder'
if (!(Test-Path "$env:RUNNER_TEMP/Meadow/notes" -PathType Container)) { throw 'Missing folder' }
Write-Host 'PASS folder navigation'
Hit 'New file (Ctrl + N)'
[System.Windows.Forms.SendKeys]::SendWait('test.py')
Hit 'Create'
Start-Sleep -Seconds 1
[System.Windows.Forms.SendKeys]::SendWait('import this')
Hit 'Run file'
$null=Locate 'Close output' 300
if ((Get-Content "$env:RUNNER_TEMP\Meadow\test.py") -ne 'import this') { throw 'Run did not save' }
Start-Sleep -Seconds 2
Capture 'run'
Hit 'Close output'
Hit 'Close file'
Write-Host 'PASS save before Run'
$private = "$env:LOCALAPPDATA\com.daronely.guoi\cpython31216\python.exe"
if (!(Test-Path $private)) {throw 'Private Python missing'}
Hit 'Terminal'
Start-Sleep -Seconds 3
Capture 'terminal'
[System.Windows.Forms.SendKeys]::SendWait('set /p guoivalue=Name:{ENTER}')
Start-Sleep -Milliseconds 600
[System.Windows.Forms.SendKeys]::SendWait('meadow{ENTER}')
Start-Sleep -Milliseconds 400
[System.Windows.Forms.SendKeys]::SendWait('set guoivalue>terminal.txt{ENTER}')
Start-Sleep -Seconds 2
Capture 'terminalInput'
if ((Get-Content "$env:RUNNER_TEMP\Meadow\terminal.txt") -notcontains 'guoivalue=meadow') {throw 'Interactive terminal failed'}
Hit 'Close dialog'
Write-Host 'PASS terminal interactive stdin and working directory'
Hit 'New file (Ctrl + N)'
[System.Windows.Forms.SendKeys]::SendWait('hello.md')
Hit 'Create'
Start-Sleep -Seconds 1
[System.Windows.Forms.SendKeys]::SendWait('A quiet morning')
Hit 'Save'
if ((Get-Content "$env:RUNNER_TEMP\Meadow\hello.md") -ne 'A quiet morning') {throw 'Content mismatch'}
Write-Host 'PASS saved text'
Capture 'editor'
Hit 'Quiet mode'
Capture 'quiet'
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
Capture 'changes'
Hit 'History'
Capture 'history'
Hit 'Branches'
Capture 'branches'
Hit 'Project hub'
Hit 'Meadow'
Hit 'hello.md'
$null=Locate 'The meadow is quiet'
Write-Host 'PASS reopened from recent'
[System.Windows.Forms.SendKeys]::SendWait('^{END} draft')
Start-Sleep -Milliseconds 600
[System.IO.File]::WriteAllText("$env:RUNNER_TEMP/Meadow/hello.md",'External version')
Hit 'Refresh'
Capture 'conflict'
Hit 'Keep a copy'
[System.Windows.Forms.SendKeys]::SendWait('draft.md')
Hit 'Save copy'
if ((Get-Content "$env:RUNNER_TEMP/Meadow/hello.md") -ne 'External version') { throw 'Disk version lost' }
if ((Get-Content "$env:RUNNER_TEMP/Meadow/draft.md") -ne 'The meadow is quiet draft') { throw 'Draft lost' }
Write-Host 'PASS conflicting edits preserved'
Hit 'GUOI home'
Hit 'Editor'
Hit 'Live preview'
Hit 'Terminal'
Start-Sleep -Seconds 3
[System.Windows.Forms.SendKeys]::SendWait('set guoikeep=orchard{ENTER}')
Start-Sleep -Milliseconds 500
Capture 'docked'
Hit 'Quiet mode'
Capture 'focusedEditor'
Hit 'Leave quiet mode'
Hit 'Commands'
[System.Windows.Forms.SendKeys]::SendWait('terminal')
Start-Sleep -Milliseconds 500
[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')
Start-Sleep -Seconds 1
[System.Windows.Forms.SendKeys]::SendWait('set guoikeep>retained.txt{ENTER}')
Start-Sleep -Seconds 2
Capture 'terminalRestored'
if ((Get-Content "$env:RUNNER_TEMP/Meadow/retained.txt") -notcontains 'guoikeep=orchard') {throw 'Editor lost the original shell'}
Hit 'Terminal'
Hit 'Live preview'
Write-Host 'PASS Editor terminal state after Quiet mode and Commands'
if ($env:GUOI_AI -eq 'yes') {
 Hit 'GUOI home'
 Hit 'Labs'
 Hit 'Models'
 Hit 'Install Gooya · Persian'
 $null=Locate 'Use' 480
 Hit 'Use'
 Hit 'Read aloud'
 $null=Locate 'Audio ready' 240
 Capture 'gooya'
 Hit 'Download WAV'
 Start-Sleep -Seconds 2
 $wavePath=Join-Path $env:RUNNER_TEMP 'guoi-recording.wav'
 [System.Windows.Forms.SendKeys]::SendWait("^a$wavePath{ENTER}")
 Start-Sleep -Seconds 2
 $wav=[IO.File]::ReadAllBytes($wavePath)
 if($wav.Length -lt 1000 -or [Text.Encoding]::ASCII.GetString($wav,8,4) -ne 'WAVE'){throw 'Invalid recording'}
 Write-Host 'PASS native WAV export'
 Write-Host 'PASS downloaded Gooya and synthesized Persian audio in GUOI'
 Hit 'Models'
 Hit 'Install Qwen 2.5 · Chat'
 $null=Locate 'Chat with Qwen' 800
 Hit 'Chat with Qwen'
 Hit 'Message'
 [System.Windows.Forms.SendKeys]::SendWait('Where can I open a project?')
 Hit 'Send'
 $null=Locate 'Companion reply' 600
 Capture 'qwen'
 Write-Host 'PASS local companion response'
 Hit 'Close dialog'
 Hit 'Compare'
 Hit 'Choose model B'
 Hit 'Use On device B'
 Hit 'Run benchmark'
 $null=Locate 'Benchmark complete' 1000
 Capture 'benchmark'
 Write-Host 'PASS two local Qwen benchmark runs'
 # The verified Qwen bundle includes llama-server. This disposable key never
 # leaves the runner. Check the real HTTP and Credential Manager paths together.
 function CustomSlot {
   Hit 'Chat'
   Hit 'Choose model A'
   Hit 'Use Custom A'
   Hit 'Model ID 0'
   [System.Windows.Forms.SendKeys]::SendWait('guoi')
   Start-Sleep -Milliseconds 600
 }
 $engineRoot=Join-Path $env:LOCALAPPDATA 'com.daronely.guoi\engines'
 $fileKey=Join-Path $env:RUNNER_TEMP 'temporary-model-key'
 $trial=[Guid]::NewGuid().ToString('N')
 [IO.File]::WriteAllText($fileKey,$trial)
 $modelServer=Start-Process "$engineRoot\llama\llama-server.exe" -WorkingDirectory $engineRoot -ArgumentList "-m qwen.gguf --alias guoi --host 127.0.0.1 --port 11434 -c 3072 --api-key-file `"$fileKey`"" -WindowStyle Hidden -PassThru
 try {
   for($i=0;$i -lt 75;$i++) {
     if($modelServer.HasExited){throw 'Loopback model server stopped'}
     try { $health=Invoke-RestMethod 'http://127.0.0.1:11434/health' -TimeoutSec 2; if($health.status -eq 'ok'){break} } catch {}
     Start-Sleep -Seconds 1
   }
   [Pointer]::SetForegroundWindow($app.MainWindowHandle)
   CustomSlot
   Hit 'API key A'
   [System.Windows.Forms.SendKeys]::SendWait('sample-invalid')
   Hit 'Test & save'
   $null=Locate 'API key rejected (401). Check the key and try again.' 50
   Capture 'rejected'
   Hit 'API key A'
   [System.Windows.Forms.SendKeys]::SendWait("^a$trial")
   Hit 'Test & save'
   $null=Locate 'API key verified and saved' 130
   Capture 'verified'
   Write-Host 'PASS real authenticated Qwen validation after rejection'
 } finally {
   if(!$modelServer.HasExited){$modelServer.Kill()}
   Remove-Item -LiteralPath $fileKey -Force
   $trial=$null
 }

}
$portrait = Join-Path $env:APPDATA 'com.daronely.guoi\character.json'
if (!(Test-Path $portrait) -or !(Get-Content $portrait -Raw | ConvertFrom-Json).name) {throw 'Missing character backup'}
Write-Host 'PASS character backup'
Hit 'Settings (Ctrl + ,)'
Hit 'Close dialog'
$hwnd = $app.MainWindowHandle
Hit 'Close'
Start-Sleep -Seconds 1
if ($app.HasExited -or [Pointer]::IsWindowVisible($hwnd)) {throw 'Close to tray failed'}
[Pointer]::ShowWindowAsync($hwnd,5)
Start-Sleep -Seconds 1
[Pointer]::SetForegroundWindow($hwnd)
Hit 'Settings (Ctrl + ,)'
Hit 'Close to system tray'
Hit 'Close dialog'
Write-Host 'PASS close to tray and Windows show'
Hit 'Close'
if (!$app.WaitForExit(5500)) {throw 'Close failed'}
Write-Host 'PASS exit'
if ($env:GUOI_AI -eq 'yes') {
  $app=Start-Process "$env:LOCALAPPDATA\GUOI\guoi.exe" -PassThru
  Start-Sleep -Seconds 7
  $app.Refresh()
  $window=[System.Windows.Automation.AutomationElement]::FromHandle($app.MainWindowHandle)
  [Pointer]::SetForegroundWindow($app.MainWindowHandle)
  $null=Locate 'GUOI home'
  $small=[Pointer]::SendMessageW($app.MainWindowHandle,127,[UIntPtr]::Zero,[IntPtr]::Zero)
  $big=[Pointer]::SendMessageW($app.MainWindowHandle,127,[UIntPtr]1,[IntPtr]::Zero)
  if ($small -eq [IntPtr]::Zero -or $small -ne $big) {throw 'Icon handles not restored'}
  Capture 'reopened'
  Hit 'Labs'
  CustomSlot
  $null=Locate 'Saved in Windows Credential Manager'
  Capture 'keyRestored'
  Hit 'Remove key A'
  $null=Locate 'Removed from Windows'
  Write-Host 'PASS saved model key restored and forgotten after app restart'
  Hit 'Project Hub'
  Hit 'Meadow'
  $null=Locate 'Close file'
  Capture 'restored'
  if($testLink -and $linkShell.CreateShortcut($testLink).IconLocation.Split(',')[0] -ne $ico){throw 'Lost custom shortcut'}
  Write-Host 'PASS second launch with matching icon handles and restored editor'
  Hit 'Close'
  if (!$app.WaitForExit(5500)) {throw 'Final exit failed'}
}

if ($env:GUOI_AI -ne 'yes') {
  # Exercise the shipped runner with a fresh CLI home on the disposable runner.
  $env:DOTNET_CLI_HOME = Join-Path $env:RUNNER_TEMP 'cold-dotnet'
  if (!(dotnet --list-sdks | Where-Object { $_ -match '^10\.' })) {
    throw 'Windows QA needs .NET 10 SDK'
  }
  & $private -I tests/csharp.py
  if ($LASTEXITCODE) {throw 'C# cold or warm launch failed'}
  & $private -I tests/installers.py
  if ($LASTEXITCODE) {throw 'Installer checks failed'}
}
