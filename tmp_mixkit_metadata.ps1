$urls = @(
 'https://mixkit.co/free-stock-video/stock-financial-market-information-46990/',
 'https://mixkit.co/free-stock-video/stock-subscription-data-in-a-real-time-screen-47796/',
 'https://mixkit.co/free-stock-video/stock-market-information-online-47213/',
 'https://mixkit.co/free-stock-video/stock-market-concept-3d-30873/'
)
foreach ($url in $urls) {
 Write-Host "===== $url ====="
 $r = Invoke-WebRequest -Uri $url -Headers @{ 'User-Agent' = 'Mozilla/5.0' } -UseBasicParsing
 $js = [regex]::Match($r.Content, '<script type="application/ld\+json"[^>]*>(.*?)</script>', 'Singleline')
 if ($js.Success) {
  $json = $js.Groups[1].Value
  try {
   $obj = ConvertFrom-Json $json
   if ($obj -is [System.Collections.IDictionary]) {
    foreach ($o in $obj.'@graph') {
     if ($o.'@type' -eq 'VideoObject') {
      Write-Host "name: $($o.name)"
      Write-Host "contentUrl: $($o.contentUrl)"
      Write-Host "description: $($o.description)"
      Write-Host "thumbnail: $($o.thumbnailUrl)"
      Write-Host
     }
    }
   }
  } catch {
   Write-Host "JSON parse failed: $($_.Exception.Message)"
  }
 } else {
  Write-Host 'no JSON-LD found'
 }
}
