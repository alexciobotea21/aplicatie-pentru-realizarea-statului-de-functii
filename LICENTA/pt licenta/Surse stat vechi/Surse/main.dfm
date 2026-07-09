object F_main: TF_main
  Left = 103
  Top = 141
  Width = 845
  Height = 521
  Caption = 'Stat de functiuni'
  Color = clGradientInactiveCaption
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  Menu = MainMenu1
  OldCreateOrder = False
  Position = poScreenCenter
  WindowState = wsMaximized
  OnCreate = FormCreate
  OnShow = FormShow
  PixelsPerInch = 96
  TextHeight = 13
  object StatusBar1: TStatusBar
    Left = 0
    Top = 456
    Width = 837
    Height = 19
    Panels = <>
    SimplePanel = True
    SimpleText = 'Stat de functiuni - ver. 1.0'
  end
  object MainMenu1: TMainMenu
    Left = 392
    Top = 232
    object Discipline1: TMenuItem
      Caption = 'Discipline'
      OnClick = Discipline1Click
    end
    object Grade1: TMenuItem
      Caption = 'Grade'
      OnClick = Grade1Click
    end
    object Personal1: TMenuItem
      Caption = 'Personal didactic'
      OnClick = Personal1Click
    end
    object Setari1: TMenuItem
      Caption = 'Setari'
      OnClick = Setari1Click
    end
    object Nota1: TMenuItem
      Caption = 'Nota de sarcini'
      OnClick = Nota1Click
    end
    object Optimizare1: TMenuItem
      Caption = 'Optimizare'
      OnClick = Optimizare1Click
    end
    object Stat1: TMenuItem
      Caption = 'Stat de functiuni'
      OnClick = Stat1Click
    end
    object Raport1: TMenuItem
      Caption = 'Raport'
      OnClick = Raport1Click
    end
    object Ajutor1: TMenuItem
      Caption = 'Ajutor'
      OnClick = Ajutor1Click
    end
  end
  object ADOConnection1: TADOConnection
    LoginPrompt = False
    Mode = cmReadWrite
    Provider = 'Microsoft.Jet.OLEDB.4.0'
    Left = 360
    Top = 232
  end
  object find_way: TOpenDialog
    Filter = 'Database files (*.mdb)|*.mdb'
    Title = 'Select the database'
    Left = 424
    Top = 232
  end
end
