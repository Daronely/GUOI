$ErrorActionPreference='Stop'
$shell=New-Object -ComObject WScript.Shell
$folders=@([Environment]::GetFolderPath('DesktopDirectory'),[Environment]::GetFolderPath('Programs'),(Join-Path ([Environment]::GetFolderPath('Programs')) 'GUOI'),(Join-Path $env:APPDATA 'Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar'))
foreach($folder in $folders){
 if(!$folder -or !(Test-Path -LiteralPath $folder -PathType Container)){continue}
 foreach($file in Get-ChildItem -LiteralPath $folder -Filter 'GUOI*.lnk' -File){
   $shortcut=$shell.CreateShortcut($file.FullName)
   if($shortcut.TargetPath -ne $env:GUOI_EXE){continue}
   $icon="$env:GUOI_ICON,0"
   if(([string]$shortcut.IconLocation).Replace(', ', ',') -ne $icon){
     $shortcut.IconLocation=$icon
     $shortcut.Save()
   }
 }
}
