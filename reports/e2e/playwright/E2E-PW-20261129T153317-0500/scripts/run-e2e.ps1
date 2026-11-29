param([Parameter(Mandatory=$true)][ValidatePattern('^E2E-PW-[\w-]+$')][string]$RunId)
$ErrorActionPreference='Stop'
$qaRoot=Join-Path $env:LOCALAPPDATA 'RandomFates-QA\playwright-e2e'
if (-not (Test-Path -LiteralPath (Join-Path $qaRoot 'node_modules\@playwright\test\cli.js'))) { throw 'Playwright Test debe estar previamente instalado en el workspace QA.' }
$version=& node.exe -p "require('$($qaRoot.Replace('\','/'))/node_modules/@playwright/test/package.json').version"
if ($version -ne '1.55.1') { throw 'Esta campaña se verificó con Playwright 1.55.1; revisar compatibilidad antes de ejecutar otra versión.' }
$run=Join-Path $qaRoot "runs\$RunId"
if (Test-Path -LiteralPath $run) { throw 'RUN_ID existente: usar otro para preservar el historial.' }
$acl=Get-Acl -LiteralPath $qaRoot
if (-not $acl.AreAccessRulesProtected) { throw 'El workspace QA debe tener ACL privada antes de guardar sesiones.' }
New-Item -ItemType Directory -Path (Join-Path $run 'private') | Out-Null
New-Item -ItemType Directory -Path (Join-Path $qaRoot 'tests') -Force | Out-Null
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'playwright.config.cjs'),(Join-Path $PSScriptRoot 'otp_private.py'),(Join-Path $PSScriptRoot 'bootstrap_private.py'),(Join-Path $PSScriptRoot 'preflight.cjs') -Destination $qaRoot
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'helpers.cjs'),(Join-Path $PSScriptRoot 'randomfates.spec.cjs') -Destination (Join-Path $qaRoot 'tests')
$env:RF_RUN_ID=$RunId
$env:RF_ATTEMPT='attempt1'
Push-Location -LiteralPath $qaRoot
try {
  & python.exe '.\bootstrap_private.py'
  if($LASTEXITCODE -ne 0){throw 'Precondición Blackbox no confirmada; no iniciar el navegador.'}
  & node.exe '.\preflight.cjs' *> (Join-Path $run 'private\preflight-console.txt')
  if($LASTEXITCODE -ne 0){throw 'Preflight no confirmó frontend y API Blackbox.'}
  & node.exe '.\node_modules\@playwright\test\cli.js' test *> (Join-Path $run 'private\attempt1-console.txt')
  $result=$LASTEXITCODE
  @{attempt='attempt1';exitCode=$result;finished=[DateTimeOffset]::UtcNow.ToString('o')} | ConvertTo-Json | Set-Content -LiteralPath (Join-Path $run 'attempt1-exit.json') -Encoding UTF8
  Write-Output "Playwright exit=$result. Originales privados: $run"
} finally { Pop-Location }
# No repeticiones, publicación ni transferencias automáticas: revisar el resultado de esta corrida.
