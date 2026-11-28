$root = $PSScriptRoot

function Start-Service {
    param (
        [string]$Name
    )

    $path = Join-Path $root $Name

    Write-Host "Starting $Name..."

    Start-Process powershell.exe -ArgumentList `
        "-NoExit", `
        "-Command", `
        "Set-Location '$path'; mvn spring-boot:run"
}

Start-Service "CareerLinkEurekaServer"

Start-Sleep -Seconds 15

Start-Service "CareerLinkAuthService"
Start-Service "CareerLinkApplicationService"
Start-Service "CareerLinkJobService"
Start-Service "CareerLinkProfileService"

Start-Sleep -Seconds 15

$gatewayPath = Join-Path $root "CareerLinkAPIGateway"
Write-Host "Starting CareerLinkAPIGateway on port 8085..."
Start-Process powershell.exe -ArgumentList `
    "-NoExit", `
    "-Command", `
    "Set-Location '$gatewayPath'; `$env:PORT='8085'; mvn spring-boot:run"

Write-Host ""
Write-Host "All CareerLink services started."