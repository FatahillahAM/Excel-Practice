Attribute VB_Name = "modTimer"
Option Explicit

' Timer of the Ujian Akhir (template v2, ticket 7.3), the pattern of spike 7.1.
' Start writes the attempt's deadline into the custom property WHE_DeadlineUtc
' as ISO 8601 UTC (2026-12-08T10:00:00.000Z). When it is absent, empty,
' TEMPLATE or not in that form (every Level 1-9 file), the timer does nothing.
' Otherwise a tick every TICK_SECONDS at most shows "Sisa waktu m:ss" in the
' status bar, and at the deadline modFinish.FinishAuto saves, sends and closes
' this workbook like Finish. A file opened after its deadline runs FinishAuto
' at once. The server holds the limit; this timer only sends in time.
' ThisWorkbook calls StartTimer (Workbook_Open, Workbook_Activate) and
' StopTimer (Workbook_BeforeClose): no pending OnTime may reopen a closed file.
' The file is ASCII. No identifier differs from one of modFinish only by case.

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

Private Const TICK_SECONDS As Long = 15
Private Const DEADLINE_PROP As String = "WHE_DeadlineUtc"
Private Const STATUS_PREFIX As String = "Sisa waktu "

Private nextTick As Date
Private tickScheduled As Boolean
Private finishStarted As Boolean

' Starts the countdown when the file has a deadline; does nothing when a tick
' is already scheduled or Finish already ran at the deadline. The first tick
' runs through OnTime, once Excel is idle: never inside Workbook_Open, where
' FinishAuto (save, close, quit) of a file opened past its deadline is unsafe.
Public Sub StartTimer()
    If tickScheduled Or finishStarted Then Exit Sub
    If Not HasDeadline() Then Exit Sub
    nextTick = Now
    Application.OnTime nextTick, TickMacro()
    tickScheduled = True
End Sub

' Cancels the pending tick and clears the status bar.
Public Sub StopTimer()
    On Error Resume Next
    If tickScheduled Then
        Application.OnTime nextTick, TickMacro(), , False
        tickScheduled = False
    End If
    Application.StatusBar = False
End Sub

' Run by OnTime only (TickMacro).
Public Sub Tick()
    Dim secondsLeft As Long
    Dim waitSeconds As Long

    tickScheduled = False
    If finishStarted Or Not HasDeadline() Then
        Application.StatusBar = False
        Exit Sub
    End If
    secondsLeft = SecondsToDeadline()
    If secondsLeft <= 0 Then
        finishStarted = True
        Application.StatusBar = False
        modFinish.FinishAuto True
        Exit Sub
    End If
    Application.StatusBar = STATUS_PREFIX & (secondsLeft \ 60) & ":" & Format$(secondsLeft Mod 60, "00")
    waitSeconds = TICK_SECONDS
    If secondsLeft < waitSeconds Then waitSeconds = secondsLeft
    nextTick = Now + TimeSerial(0, 0, waitSeconds)
    Application.OnTime nextTick, TickMacro()
    tickScheduled = True
End Sub

' The procedure OnTime runs, in this workbook (an apostrophe in its name doubled).
Private Function TickMacro() As String
    TickMacro = "'" & Replace(ThisWorkbook.Name, "'", "''") & "'!modTimer.Tick"
End Function

' True when WHE_DeadlineUtc holds yyyy-mm-ddThh:nn:ss, then optional
' fraction digits, then Z.
Private Function HasDeadline() As Boolean
    Dim deadlineText As String

    deadlineText = DeadlinePropertyText()
    HasDeadline = False
    If Len(deadlineText) < 20 Then Exit Function
    If Right$(deadlineText, 1) <> "Z" Then Exit Function
    If Not (Left$(deadlineText, 19) Like "####-##-##T##:##:##") Then Exit Function
    If Len(deadlineText) > 20 Then
        If Not (Mid$(deadlineText, 20, Len(deadlineText) - 20) Like ".#*") Then Exit Function
    End If
    HasDeadline = True
End Function

' Whole seconds from now (UTC) to the deadline; negative once it has passed.
' Only after HasDeadline; the fraction of a second is ignored.
Private Function SecondsToDeadline() As Long
    Dim deadlineText As String
    Dim deadlineUtc As Date

    deadlineText = DeadlinePropertyText()
    deadlineUtc = DateSerial(CInt(Mid$(deadlineText, 1, 4)), CInt(Mid$(deadlineText, 6, 2)), CInt(Mid$(deadlineText, 9, 2))) + _
                  TimeSerial(CInt(Mid$(deadlineText, 12, 2)), CInt(Mid$(deadlineText, 15, 2)), CInt(Mid$(deadlineText, 18, 2)))
    SecondsToDeadline = CLng((deadlineUtc - UtcNow()) * 86400#)
End Function

Private Function UtcNow() As Date
    Dim st As SYSTEMTIME

    GetSystemTime st
    UtcNow = DateSerial(st.wYear, st.wMonth, st.wDay) + TimeSerial(st.wHour, st.wMinute, st.wSecond)
End Function

Private Function DeadlinePropertyText() As String
    On Error GoTo Missing
    DeadlinePropertyText = Trim$(CStr(ThisWorkbook.CustomDocumentProperties(DEADLINE_PROP).Value))
    Exit Function
Missing:
    DeadlinePropertyText = ""
End Function
