pipeline {
    agent any

    options {
        timeout(time: 15, unit: 'MINUTES')
    }

    environment {
        VERCEL_ORG_ID = 'team_jx1exPdxrmCJNp4FbxpJkJDZ'
        VERCEL_PROJECT_ID = 'prj_7j2tgERlxNmlIvv5hm5Lx3OUVQPw'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Verify') {
            steps {
                script {
                    powershell '''
                    $ErrorActionPreference = 'Stop'
                    $root = $env:WORKSPACE
                    $missing = @()

                    foreach ($f in @('index.html', 'css/styles.css', 'js/app.js', 'assets/favicon.svg')) {
                        if (-not (Test-Path (Join-Path $root $f))) { $missing += $f }
                    }

                    $html = Get-Content (Join-Path $root 'index.html') -Raw
                    $js   = Get-Content (Join-Path $root 'js/app.js') -Raw

                    $pattern = '(?:src|href)="((?:assets|css|js)/[^"]+)"|image: +"((?:assets|css|js)/[^"]+)"'
                    $refs = [regex]::Matches($html + $js, $pattern)
                    foreach ($m in $refs) {
                        $path = if ($m.Groups[1].Success) { $m.Groups[1].Value } else { $m.Groups[2].Value }
                        if (-not (Test-Path (Join-Path $root $path))) { $missing += $path }
                    }
                    $missing = $missing | Sort-Object -Unique

                    if ($missing.Count -gt 0) {
                        Write-Host 'Missing local files referenced by the site:'
                        $missing | ForEach-Object { Write-Host "  - $_" }
                        exit 1
                    }

                    $node = Get-Command node -ErrorAction SilentlyContinue
                    if ($node) {
                        node --check (Join-Path $root 'js/app.js')
                        if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
                        Write-Host 'js/app.js syntax is valid.'
                    } else {
                        Write-Host 'node not found on agent - skipping JS syntax check.'
                    }

                    Write-Host 'All local asset references resolve.'
                    '''
                }
            }
        }

        stage('Deploy') {
            when {
                anyOf {
                    branch 'main'
                    
                }
            }
            steps {
                bat 'npx --yes vercel@latest deploy . --prod --yes'
            }
        }
    }

    post {
        success {
            echo 'Site deployed to Vercel production.'
        }
        failure {
            echo 'Pipeline failed - check the Verify stage output.'
        }
    }
}
