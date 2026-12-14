Option Explicit
Dim fso, sh, dir, url, http, i, browser, candidates, p, q, cmd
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

If Not IsUp() Then
  cmd = q & "C:\Users\obino\AppData\Local\Programs\Python\Python312\python.exe" & q & " -m http.server 8080 --bind localhost --directory " & q & dir & q
  sh.Run cmd, 0, False
  For i = 1 To 20
    WScript.Sleep 100
    If IsUp() Then Exit For
  Next
End If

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


