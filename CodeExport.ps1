cls

# Define the root folder of your project
$rootFolder = "C:\Dev\codeCamp25"

# Define the output file
$outputFile = Join-Path $rootFolder "_export\code.txt"

# --- Script Start ---

# Create export directory if it doesn't exist
$outputDir = Split-Path $outputFile
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
}

# Remove previous output file if it exists
if (Test-Path $outputFile) {
    Remove-Item $outputFile
}

# Define directories and files to EXCLUDE from the scan
$excludeDirs = @("codeCamp25\Tests\bin","codeCamp25\Tests\obj","bin", "obj", ".git", ".vs", "_export", "node_modules", "wwwroot\lib")
$excludeFiles = @() # You can add specific file names here if needed

# --- NEW: Initialize counters for the summary ---
$fileCount = 0
$totalSize = 0L # Use 'L' to define as a 64-bit integer for large projects

# Helper function to write file content to the output file
function Write-FileContent {
    param (
        [string]$fullPath,
        [string]$relativePath
    )
    $content = @()
    $content += "File: $relativePath"
    try {
        $content += Get-Content $fullPath -Raw -Encoding UTF8
    } catch {
        $content += "[Error reading file: $($_.Exception.Message)]"
    }
    $content += "----------------------------------------"
    $content | Out-File -FilePath $outputFile -Append -Encoding UTF8
}

Write-Host "Starting code export..." -ForegroundColor Yellow
Write-Host "Scanning files in: $rootFolder" -ForegroundColor Yellow
Write-Host "----------------------------------------"

# Get all files recursively from the root folder
Get-ChildItem -Path $rootFolder -File -Recurse | ForEach-Object {
    $file = $_
    $fullPath = $file.FullName
    $relativePath = $fullPath.Substring($rootFolder.Length + 1)

    # --- Exclusion Logic ---
    if ($excludeFiles -contains $file.Name) { return }

    $isInExcludedDir = $false
    foreach ($dir in $excludeDirs) {
        if ($relativePath.StartsWith("$dir\") -or $relativePath.StartsWith("$dir/")) {
            $isInExcludedDir = $true
            break
        }
    }

    # --- NEW: Specific subdirectory exclusions ---
    $excludedSubDirs = @("Tests\bin", "Tests/obj")
    foreach ($subDir in $excludedSubDirs) {
        if ($relativePath -like "$subDir\*" -or $relativePath -like "$subDir/*") {
            $isInExcludedDir = $true
            break
        }
    }

    if ($isInExcludedDir) { return }
    
    # --- NEW: Console Logging and Summary Calculation ---
    $fileCount++
    $totalSize += $file.Length

    # Format the file size for readable output (Bytes, KB, or MB)
    $formattedSize = if ($file.Length -ge 1MB) {
        "{0:N2} MB" -f ($file.Length / 1MB)
    } elseif ($file.Length -ge 1KB) {
        "{0:N2} KB" -f ($file.Length / 1KB)
    } else {
        "{0} bytes" -f $file.Length
    }

    # Print the file being processed to the console
    Write-Host ("Processing: {0} ({1})" -f $relativePath, $formattedSize) -ForegroundColor Cyan

    # --- Process the File ---
    Write-FileContent -fullPath $fullPath -relativePath $relativePath
}

# --- NEW: Final Summary ---
$formattedTotalSize = if ($totalSize -ge 1MB) {
    "{0:N2} MB" -f ($totalSize / 1MB)
} elseif ($totalSize -ge 1KB) {
    "{0:N2} KB" -f ($totalSize / 1KB)
} else {
    "{0} bytes" -f $totalSize
}

Write-Host "----------------------------------------"
Write-Host "Code export complete." -ForegroundColor Green
Write-Host "Processed a total of $fileCount files." -ForegroundColor Green
Write-Host "Total size of all files: $formattedTotalSize" -ForegroundColor Green
Write-Host "Output file located at: $outputFile" -ForegroundColor Green