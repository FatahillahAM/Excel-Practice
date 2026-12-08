Attribute VB_Name = "modTimerSpike"
Option Explicit

' Spike 7.1: 60-minute timer of the Ujian Akhir, shortened to SPIKE_MINUTES.
' Not part of any template. No network: at the deadline it saves, writes the
' log and closes like Finish does (Excel quits only when nothing else is open).
' Evidence goes to timer-log.txt next to this workbook.

Private Type SYSTEMTIME
    wYear As Integer
    wMonth As Integer
    wDayOfWeek As Integer
    wDay As Integer
    wHour As Integer
    wMinute As Integer
    wSecond As Integer
    wMilliseconds As Integer
End Type

#If VBA7 Then
Private Declare PtrSafe Sub GetSystemTime Lib "kernel32" (lpSystemTime As SYSTEMTIME)
#Else
Private Declare Sub GetSystemTime Lib "kernel32" (lpSystemTime As SYSTEMTIME)
#End If

Private Const SPIKE_MINUTES As Long = 2
Private Const TICK_SECONDS As Long = 15
Private Const DEADLINE_PROP As String = "WHE_DeadlineUtc"

Private nextTick As Date
Private tickScheduled As Boolean

' Called by Workbook_Open. The deadline is fixed once (UTC) and kept in the file.
Public Sub StartTimer()
    If Len(DeadlineText()) = 0 Then
        SetDeadline UtcNow() + TimeSerial(0, SPIKE_MINUTES, 0)
        WriteLog "deadline set " & DeadlineText()
    End If
    WriteLog "open, remaining " & RemainingSeconds() & " s"
    Tick
End Sub

' Called by Workbook_BeforeClose: no pending OnTime may reopen this file.
Public Sub StopTimer()
    On Error Resume Next
    If tickScheduled Then
        Application.OnTime nextTick, TickMacro(), , False
        tickScheduled = False
        WriteLog "timer cancelled on close"
    End If
    Application.StatusBar = False
End Sub

Public Sub Tick()
    Dim remaining As Long
    Dim waitSeconds As Long

    tickScheduled = False
    remaining = RemainingSeconds()
    If remaining <= 0 Then
        AutoFinish -remaining
        Exit Sub
    End If
    Application.StatusBar = "Sisa waktu " & (remaining \ 60) & ":" & Format$(remaining Mod 60, "00")
    waitSeconds = TICK_SECONDS
    If remaining < waitSeconds Then waitSeconds = remaining
    nextTick = Now + TimeSerial(0, 0, waitSeconds)
    Application.OnTime nextTick, TickMacro()
    tickScheduled = True
End Sub

' Run by hand before each test: a fresh deadline on the next open.
Public Sub ResetDeadline()
    On Error Resume Next
    ThisWorkbook.CustomDocumentProperties(DEADLINE_PROP).Delete
    On Error GoTo 0
    StopTimer
    WriteLog "deadline reset"
    MsgBox "Deadline dihapus. Save, tutup, lalu buka lagi untuk mulai tes berikutnya.", vbInformation, "Spike 7.1"
End Sub

Private Sub AutoFinish(ByVal lateSeconds As Long)
    Dim alertsWere As Boolean

    On Error GoTo Failed
    WriteLog "deadline reached, late " & lateSeconds & " s"
    Application.StatusBar = False
    alertsWere = Application.DisplayAlerts
    Application.DisplayAlerts = False
    ThisWorkbook.Save
    Application.DisplayAlerts = alertsWere
    WriteLog "saved; other open = " & Not ExcelCanQuit()
    ThisWorkbook.Saved = True
    If ExcelCanQuit() Then
        WriteLog "quit Excel"
        Application.Quit
    Else
        WriteLog "close this workbook only"
        ThisWorkbook.Close False
    End If
    Exit Sub
Failed:
    Application.DisplayAlerts = True
    WriteLog "ERROR " & Err.Number & " " & Err.Description
End Sub

Private Function TickMacro() As String
    TickMacro = "'" & ThisWorkbook.Name & "'!modTimerSpike.Tick"
End Function

Private Function UtcNow() As Date
    Dim st As SYSTEMTIME
    GetSystemTime st
    UtcNow = DateSerial(st.wYear, st.wMonth, st.wDay) + TimeSerial(st.wHour, st.wMinute, st.wSecond)
End Function

Private Function DeadlineText() As String
    On Error Resume Next
    DeadlineText = ""
    DeadlineText = CStr(ThisWorkbook.CustomDocumentProperties(DEADLINE_PROP).Value)
End Function

Private Sub SetDeadline(ByVal deadlineUtc As Date)
    ThisWorkbook.CustomDocumentProperties.Add Name:=DEADLINE_PROP, LinkToContent:=False, _
        Type:=msoPropertyTypeString, Value:=Format$(deadlineUtc, "yyyy-mm-dd\Thh:nn:ss\Z")
End Sub

Private Function RemainingSeconds() As Long
    Dim t As String
    Dim deadlineUtc As Date
    t = DeadlineText()
    deadlineUtc = DateSerial(CInt(Mid$(t, 1, 4)), CInt(Mid$(t, 6, 2)), CInt(Mid$(t, 9, 2))) + _
                  TimeSerial(CInt(Mid$(t, 12, 2)), CInt(Mid$(t, 15, 2)), CInt(Mid$(t, 18, 2)))
    RemainingSeconds = CLng((deadlineUtc - UtcNow()) * 86400#)
End Function

Private Function ExcelCanQuit() As Boolean
    Dim book As Workbook
    Dim bookWindow As Window
    On Error GoTo CannotTell
    If Application.ProtectedViewWindows.Count > 0 Then Exit Function
    For Each book In Application.Workbooks
        If Not book Is ThisWorkbook Then
            If Not book.Saved Then Exit Function
            For Each bookWindow In book.Windows
                If bookWindow.Visible Then Exit Function
            Next bookWindow
        End If
    Next book
    ExcelCanQuit = True
    Exit Function
CannotTell:
    ExcelCanQuit = False
End Function

Private Sub WriteLog(ByVal text As String)
    Dim f As Integer
    On Error Resume Next
    If Len(ThisWorkbook.Path) = 0 Then Exit Sub
    f = FreeFile
    Open ThisWorkbook.Path & "\timer-log.txt" For Append As #f
    Print #f, Format$(Now, "yyyy-mm-dd hh:nn:ss") & " | " & text
    Close #f
End Sub
