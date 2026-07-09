object F_setari: TF_setari
  Left = 283
  Top = 185
  BorderIcons = [biSystemMenu, biMinimize]
  BorderStyle = bsSingle
  Caption = 'Setari'
  ClientHeight = 211
  ClientWidth = 614
  Color = clBtnFace
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  FormStyle = fsStayOnTop
  OldCreateOrder = False
  Position = poDesktopCenter
  OnClose = FormClose
  OnShow = FormShow
  PixelsPerInch = 96
  TextHeight = 13
  object Label1: TLabel
    Left = 16
    Top = 8
    Width = 79
    Height = 13
    Caption = 'Incarcare posturi'
  end
  object Label2: TLabel
    Left = 320
    Top = 8
    Width = 80
    Height = 13
    Caption = 'Distributie posturi'
  end
  object Bevel1: TBevel
    Left = 304
    Top = 8
    Width = 2
    Height = 193
  end
  object DBGrid1: TDBGrid
    Left = 16
    Top = 32
    Width = 273
    Height = 129
    DataSource = DataSource1
    TabOrder = 0
    TitleFont.Charset = DEFAULT_CHARSET
    TitleFont.Color = clWindowText
    TitleFont.Height = -11
    TitleFont.Name = 'MS Sans Serif'
    TitleFont.Style = []
    Columns = <
      item
        Expanded = False
        FieldName = 'tip'
        Width = 33
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'fizic'
        Width = 46
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'fizic_plecat'
        Width = 57
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'vacant'
        Width = 37
        Visible = True
      end>
  end
  object DBGrid2: TDBGrid
    Left = 320
    Top = 32
    Width = 273
    Height = 129
    DataSource = DataSource2
    Options = [dgTitles, dgIndicator, dgColumnResize, dgColLines, dgRowLines, dgTabs, dgConfirmDelete, dgCancelOnExit]
    TabOrder = 1
    TitleFont.Charset = DEFAULT_CHARSET
    TitleFont.Color = clWindowText
    TitleFont.Height = -11
    TitleFont.Name = 'MS Sans Serif'
    TitleFont.Style = []
    Columns = <
      item
        Expanded = False
        FieldName = 'tip'
        Width = 35
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'fizic'
        Width = 41
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'fizic_plecat'
        Width = 57
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'transformat'
        Width = 57
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'vacant'
        Width = 39
        Visible = True
      end>
  end
  object BitBtn1: TBitBtn
    Left = 520
    Top = 176
    Width = 75
    Height = 25
    Caption = 'Actualizeaza'
    TabOrder = 2
    OnClick = BitBtn1Click
  end
  object BitBtn2: TBitBtn
    Left = 16
    Top = 176
    Width = 75
    Height = 25
    Hint = 'Vizualizeaza gradele didactice'
    Caption = 'Vezi grade '
    TabOrder = 3
    OnClick = BitBtn2Click
  end
  object ADOTable1: TADOTable
    Connection = F_main.ADOConnection1
    CursorType = ctStatic
    TableName = 'incarcare_posturi'
    Left = 216
    Top = 112
  end
  object DataSource1: TDataSource
    DataSet = ADOTable1
    Left = 248
    Top = 112
  end
  object ADOTable2: TADOTable
    Connection = F_main.ADOConnection1
    TableName = 'distributie_posturi'
    Left = 400
    Top = 88
  end
  object DataSource2: TDataSource
    DataSet = ADOTable2
    Left = 432
    Top = 88
  end
end
