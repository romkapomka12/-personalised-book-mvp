# Dot-source: . ./scripts/use-node.ps1
$nodeVersion = (Get-Content -LiteralPath (Join-Path $PSScriptRoot '../.nvmrc')).Trim()
$portableNode = Join-Path $env:LOCALAPPDATA "YoursInStory/runtime/node-v$nodeVersion-win-x64"
if (Test-Path -LiteralPath (Join-Path $portableNode 'node.exe')) {
  $env:Path = "$portableNode;$env:Path"
}
$actualNodeVersion = & node --version
if ($actualNodeVersion -ne "v$nodeVersion") {
  throw "Use Node $nodeVersion from .nvmrc. Current: $actualNodeVersion"
}
Write-Host "Yours in Story: Node $actualNodeVersion"
