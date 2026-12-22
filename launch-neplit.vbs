Option Explicit
Dim fso, sh, dir, url, http, i, browser, candidates, p, q, cmd, pythonExe, killCmd
q = Chr(34)
Set fso = CreateObject("Scripting.FileSystemObject")
Set sh = CreateObject("WScript.Shell")
dir = fso.GetParentFolderName(WScript.ScriptFullName)
url = "http://localhost:8080/index.html"

Function IsUp()
  On Error Resume Next
  Set http = CreateObject("MSXML2.ServerXMLHTTP.6.0")
  http.setTimeouts 250, 250, 250, 250
  http.Open "GET", url, False
  http.Send
  IsUp = (Err.Number = 0 And http.Status >= 200 And http.Status < 400)
  Err.Clear
End Function

' Terminate any stale python.exe listening on port 8080 (or running an
' http.server for 8080 from some other folder), so the server started below
' is guaranteed to serve THIS repo folder and nothing older. Runs
' synchronously (wait = True) so the port is free before we bind it again.
Sub KillStalePythonOn8080()
  On Error Resume Next
  killCmd = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -Command " & q & _
    "$conns = Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue; " & _
    "foreach ($c in $conns) { $proc = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue; " & _
    "if ($proc -and $proc.ProcessName -like 'python*') { Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue } }; " & _
    "Get-CimInstance Win32_Process -ErrorAction SilentlyContinue | " & _
    "Where-Object { $_.Name -like 'python*' -and ($_.CommandLine -like '*http.server*8080*' -or $_.CommandLine -like '*server.py*') } | " & _
    "ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }" & q
  sh.Run killCmd, 0, True
  Err.Clear
End Sub

KillStalePythonOn8080
WScript.Sleep 300

pythonExe = "C:\Users\obino\AppData\Local\Programs\Python\Python312\python.exe"
If Not fso.FileExists(pythonExe) Then pythonExe = "python"

' Point this script's working directory at the repo folder too, so the shell
' that launches the server inherits it (the cmd wrapper below also does cd /d).
sh.CurrentDirectory = dir

' Start the hidden server rooted at this repo folder. The cd /d sets the
' process CurrentDirectory to the folder this script lives in (never
' wherever the shortcut happened to launch from), and --directory says the
' same explicitly. Run (not Exec) so the detached server keeps living after
' this script exits -- Exec's stdio pipes close on exit and would kill it.
If fso.FileExists(dir & "\server.py") Then
  cmd = "cmd.exe /c cd /d " & q & dir & q & " && " & q & pythonExe & q & " " & q & dir & "\server.py" & q
Else
  cmd = "cmd.exe /c cd /d " & q & dir & q & " && " & q & pythonExe & q & _
    " -m http.server 8080 --bind localhost --directory " & q & dir & q
End If
sh.Run cmd, 0, False

For i = 1 To 30
  WScript.Sleep 100
  If IsUp() Then Exit For
Next

candidates = Array( _
  sh.ExpandEnvironmentStrings("%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"), _
  sh.ExpandEnvironmentStrings("%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"), _
  sh.ExpandEnvironmentStrings("%ProgramFiles%\Google\Chrome\Application\chrome.exe"), _
  sh.ExpandEnvironmentStrings("%LocalAppData%\Google\Chrome\Application\chrome.exe") _
)

browser = ""
For Each p In candidates
  If fso.FileExists(p) Then
    browser = p
    Exit For
  End If
Next

If browser <> "" Then
  sh.Run q & browser & q & " --app=" & url, 1, False
Else
  sh.Run url, 1, False
End If
