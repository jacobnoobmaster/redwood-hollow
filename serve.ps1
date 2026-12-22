param([int]$Port = 8080)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{'.html'='text/html; charset=utf-8';'.js'='text/javascript; charset=utf-8';'.css'='text/css';'.png'='image/png';'.jpg'='image/jpeg';'.json'='application/json';'.svg'='image/svg+xml';'.ico'='image/x-icon';'.mp3'='audio/mpeg';'.ogg'='audio/ogg';'.wav'='audio/wav'}
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/"); $l.Start()
Write-Host "Serving $root at http://localhost:$Port/"
while ($l.IsListening) {
  $ctx = $l.GetContext()
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($rel -eq '') { $rel = 'index.html' }
    $path = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if (-not $path.StartsWith($root) -or -not (Test-Path $path -PathType Leaf)) { $ctx.Response.StatusCode = 404 }
    else {
      $bytes = [IO.File]::ReadAllBytes($path); $ext = [IO.Path]::GetExtension($path).ToLower()
      $ctx.Response.ContentType = $(if ($mime[$ext]) { $mime[$ext] } else { 'application/octet-stream' })
      $ctx.Response.Headers.Add('Cache-Control','no-store')
      $ctx.Response.ContentLength64 = $bytes.Length
      if ($ctx.Request.HttpMethod -ne 'HEAD') {
        $ctx.Response.OutputStream.Write($bytes,0,$bytes.Length)
      }
    }
  } catch {
    try { if (-not $ctx.Response.Headers.HasKeys() -or $ctx.Response.OutputStream.CanWrite) { $ctx.Response.StatusCode = 500 } } catch {}
  } finally {
    try { $ctx.Response.Close() } catch {}
  }
}
