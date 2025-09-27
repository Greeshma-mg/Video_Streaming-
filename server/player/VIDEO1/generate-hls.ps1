param (
    [string]$InputFile = "D:\Entri.Live\video-proto\server\player\VIDEO1\sample_640x360.mp4",  
    [string]$OutputName = "output",           
    [string]$SegmentTime = "8"                 
)

Write-Host "Generating HLS with AES-128 for $InputFile..."

Write-Host "Creating enc.key..."
[byte[]] $key = New-Object byte[] 16
(new-object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes($key)
[System.IO.File]::WriteAllBytes("D:\Entri.Live\video-proto\server\player\VIDEO1\enc.key", $key)

[byte[]] $ivBytes = New-Object byte[] 16
(new-object System.Security.Cryptography.RNGCryptoServiceProvider).GetBytes($ivBytes)
$iv = ($ivBytes | ForEach-Object { $_.ToString("X2") }) -join ""

$fullKeyPath = "D:\Entri.Live\video-proto\server\player\VIDEO1\enc.key"
@(
    "enc.key"       
    $fullKeyPath    
    $iv            
) | Set-Content -Path "D:\Entri.Live\video-proto\server\player\VIDEO1\enc.keyinfo" -Encoding ascii

Write-Host "enc.keyinfo created:"
Get-Content "D:\Entri.Live\video-proto\server\player\VIDEO1\enc.keyinfo"

Write-Host "Running ffmpeg..."
ffmpeg -y -i $InputFile `
  -hls_time $SegmentTime `
  -hls_playlist_type vod `
  -hls_segment_filename "D:\Entri.Live\video-proto\server\player\VIDEO1\${OutputName}%03d.ts" `
  -hls_key_info_file "D:\Entri.Live\video-proto\server\player\VIDEO1\enc.keyinfo" `
  "D:\Entri.Live\video-proto\server\player\VIDEO1\${OutputName}.m3u8"

Write-Host "Done! Generated files:"
Get-ChildItem "D:\Entri.Live\video-proto\server\player\VIDEO1\${OutputName}*" | Select-Object Name, Length
