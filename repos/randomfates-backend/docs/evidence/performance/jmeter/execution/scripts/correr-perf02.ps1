$jm = "C:\Users\BeeIsMega\Desktop\apache-jmeter-5.6.3\bin\jmeter.bat"
Set-Location C:\RandomFatesQA\performance
New-Item -ItemType Directory -Force resultados | Out-Null

$corridas = @(
  @{ n="perf02-10h"; a=@("-Jrun_tg02=true","-Jthreads=10","-Jrampup=3", "-Jloops=3","-Jparticipantes=10","-Jthink=200") },
  @{ n="perf02-25h"; a=@("-Jrun_tg02=true","-Jthreads=25","-Jrampup=5", "-Jloops=3","-Jparticipantes=10","-Jthink=200") },
  @{ n="perf02-50h"; a=@("-Jrun_tg02=true","-Jthreads=50","-Jrampup=10","-Jloops=3","-Jparticipantes=10","-Jthink=200") }
)

foreach ($c in $corridas) {
  Read-Host "[$($c.n)] Abre el Administrador de tareas (Detalles: node, java, postgres) y pulsa Enter"
  Remove-Item -Recurse -Force "resultados\reporte-$($c.n)" -ErrorAction SilentlyContinue
  Remove-Item -Force "resultados\$($c.n).jtl" -ErrorAction SilentlyContinue
  & $jm -n -t randomfates-perf.jmx @($c.a) -l "resultados\$($c.n).jtl" -e -o "resultados\reporte-$($c.n)"
  Write-Host "[$($c.n)] terminada $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
}