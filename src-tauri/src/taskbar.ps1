Add-Type -AssemblyName UIAutomationClient,UIAutomationTypes
$root=[System.Windows.Automation.AutomationElement]::RootElement
$condition=[System.Windows.Automation.PropertyCondition]::new([System.Windows.Automation.AutomationElement]::ClassNameProperty,'Shell_TrayWnd')
$bar=$root.FindFirst([System.Windows.Automation.TreeScope]::Children,$condition)
if ($bar) {
 foreach ($item in $bar.FindAll([System.Windows.Automation.TreeScope]::Descendants,[System.Windows.Automation.Condition]::TrueCondition)) {
  if ($item.Current.Name -match '(?i)^GUOI(\b|$)' -or $item.Current.AutomationId -match '(?i)guoi\.exe') {
   $r=$item.Current.BoundingRectangle
   if($r.Width -gt 0){[int]($r.Left+$r.Width/2);break}
  }
 }
}
