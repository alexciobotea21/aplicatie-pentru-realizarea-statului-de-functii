object F_grade: TF_grade
  Left = 251
  Top = 224
  Width = 385
  Height = 260
  BorderIcons = [biSystemMenu, biMinimize]
  Caption = 'Grade didactice'
  Color = clBtnFace
  Constraints.MinHeight = 200
  Constraints.MinWidth = 200
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  FormStyle = fsStayOnTop
  OldCreateOrder = False
  Position = poScreenCenter
  Scaled = False
  OnClose = FormClose
  OnShow = FormShow
  DesignSize = (
    377
    233)
  PixelsPerInch = 96
  TextHeight = 13
  object DBGrid1: TDBGrid
    Left = 16
    Top = 22
    Width = 346
    Height = 171
    Anchors = [akLeft, akTop, akRight, akBottom]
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
        FieldName = 'id'
        ReadOnly = True
        Title.Caption = 'tip'
        Width = 33
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'grad'
        Width = 65
        Visible = True
      end
      item
        Expanded = False
        FieldName = 'descriere'
        Width = 154
        Visible = True
      end>
  end
  object Button1: TBitBtn
    Left = 304
    Top = 200
    Width = 57
    Height = 25
    Anchors = [akRight, akBottom]
    Cancel = True
    Caption = 'Exit'
    ParentShowHint = False
    ShowHint = True
    TabOrder = 1
    OnClick = Button1Click
    Glyph.Data = {
      66010000424D6601000000000000760000002800000014000000140000000100
      040000000000F0000000C40E0000C40E00001000000000000000000000000000
      80000080000000808000800000008000800080800000C0C0C000808080000000
      FF0000FF000000FFFF00FF000000FF00FF00FFFF0000FFFFFF00FFFFFFFFFF00
      FFFFFFFF0000FFFFFFFFFF0300FFFFFF0000FFFFFFFFFF033300FFFF0000FFFF
      FFFFFF03333300FF0000FFFFFFFF0003333333000000FFFFFFFF030333333330
      0000FFFF0FFF0303333333300000FFF00FFF0303333333300000FF0E00000003
      FF3333300000F0EEEEEEEE03FF33333000000EEEEEEEEE033333333000000EEE
      EEEEEE03333333300000F0EE00000003333333300000FF0E0FFF030333333330
      0000FFF00FFF0300333333300000FFFF0FFF0333003333300000FFFFFFFF0333
      330033300000FFFFFFFF0333333300300000FFFFFFFF0000000000000000FFFF
      FFFFFFFFFFFFFFFF0000}
  end
  object ADOTable1: TADOTable
    Connection = F_main.ADOConnection1
    CursorType = ctStatic
    TableName = 'grade'
    Left = 264
  end
  object DataSource1: TDataSource
    DataSet = ADOTable1
    Left = 288
  end
end
