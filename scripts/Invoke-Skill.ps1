<#
.SYNOPSIS
PowerShell runner for standalone skill repository tst-playwright-e2e-flake-free.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/tst-playwright-e2e-flake-free'
)

$ErrorActionPreference = 'Stop'
$SkillId = '103'
$SkillSlug = 'tst-playwright-e2e-flake-free'
$RepoUrl = 'https://github.com/vbc-official/tst-playwright-e2e-flake-free.git'

$RequiredInputs = @(
    @{ Field = 'User Journey'; Detail = 'Step-by-step flow, expected UI states, and backend side effects to verify.' },
    @{ Field = 'Base URL and Env'; Detail = 'Target local dev server or staging URL, ports, and startup command (`webServer`).' },
    @{ Field = 'Auth Strategy'; Detail = 'How test users authenticate (API login + `storageState` vs UI login flow).' },
    @{ Field = 'Test Data Strategy'; Detail = 'How unique entities are seeded and cleaned up per test worker.' }
)
$Checklist = @(
    'Playwright spec using user-facing locators and web-first assertions.',
    'Zero `page.waitForTimeout` calls in the test suite.',
    'Configured trace/screenshot capture on retry in `playwright.config.ts`.',
    'Verified pass across `--repeat-each=5` with parallel workers.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Flake-Free End-to-End Browser Testing with Playwright'
            Category = 'Testing, Debugging & Quality'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
