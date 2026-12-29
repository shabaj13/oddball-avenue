param(
  [Parameter(Mandatory=$true)][string]$Video,
  [string]$Out = "qa_report.json",
  [string]$Script = "",
  [string]$Captions = "",
  [string]$Words = "",
  [string]$Shots = "",
  [string]$RenderMeta = "",
  [string]$Assets = "",
  [string]$Sources = "",
  [string]$Sheet = "",
  [string]$FramesJson = "",
  [double]$TwistSec = -1,
  [int]$Fps = 30,
  [string]$MotionScript = "",
  [switch]$SkipMotion,
  [switch]$Strict
)
$argsList = @("$PSScriptRoot\qa_gate.py", "--video", $Video, "--out", $Out, "--fps", "$Fps")
if ($Script) { $argsList += @("--script", $Script) }
if ($Captions) { $argsList += @("--captions", $Captions) }
if ($Words) { $argsList += @("--words", $Words) }
if ($Shots) { $argsList += @("--shots", $Shots) }
if ($RenderMeta) { $argsList += @("--render-meta", $RenderMeta) }
if ($Assets) { $argsList += @("--assets", $Assets) }
if ($Sources) { $argsList += @("--sources", $Sources) }
if ($Sheet) { $argsList += @("--sheet", $Sheet) }
if ($FramesJson) { $argsList += @("--frames-json", $FramesJson) }
if ($TwistSec -ge 0) { $argsList += @("--twist-sec", "$TwistSec") }
if ($MotionScript) { $argsList += @("--motion-script", $MotionScript) }
if ($SkipMotion) { $argsList += "--skip-motion" }
if ($Strict) { $argsList += "--strict" }
python @argsList
exit $LASTEXITCODE
