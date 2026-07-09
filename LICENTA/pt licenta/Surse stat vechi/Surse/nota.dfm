object F_nota: TF_nota
  Left = 260
  Top = 273
  BorderIcons = [biSystemMenu, biMinimize]
  BorderStyle = bsDialog
  Caption = 'Nota de sarcini didactice'
  ClientHeight = 284
  ClientWidth = 539
  Color = clBtnFace
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  FormStyle = fsStayOnTop
  OldCreateOrder = False
  OnClose = FormClose
  OnShow = FormShow
  PixelsPerInch = 96
  TextHeight = 13
  object Label1: TLabel
    Left = 16
    Top = 72
    Width = 48
    Height = 13
    Caption = 'Disciplina:'
  end
  object Label2: TLabel
    Left = 144
    Top = 104
    Width = 16
    Height = 13
    Caption = 'An:'
  end
  object Label3: TLabel
    Left = 272
    Top = 104
    Width = 27
    Height = 13
    Caption = 'Seria:'
  end
  object Label4: TLabel
    Left = 16
    Top = 144
    Width = 54
    Height = 13
    Caption = 'Nr studenti:'
  end
  object Label5: TLabel
    Left = 144
    Top = 144
    Width = 44
    Height = 13
    Caption = 'Nr grupe:'
  end
  object Label6: TLabel
    Left = 272
    Top = 144
    Width = 65
    Height = 13
    Caption = 'Nr semigrupe:'
  end
  object Label7: TLabel
    Left = 408
    Top = 144
    Width = 49
    Height = 13
    Caption = 'Semestrul:'
  end
  object Label8: TLabel
    Left = 16
    Top = 176
    Width = 44
    Height = 13
    Caption = 'Ore Curs:'
  end
  object Label9: TLabel
    Left = 144
    Top = 176
    Width = 61
    Height = 13
    Caption = 'Ore Seminar:'
  end
  object Label10: TLabel
    Left = 272
    Top = 176
    Width = 68
    Height = 13
    Caption = 'Ore Laborator:'
  end
  object Label11: TLabel
    Left = 408
    Top = 176
    Width = 56
    Height = 13
    Caption = 'Ore Proiect:'
  end
  object Label12: TLabel
    Left = 16
    Top = 240
    Width = 63
    Height = 13
    Caption = 'Fel verificare:'
  end
  object Label13: TLabel
    Left = 144
    Top = 240
    Width = 55
    Height = 13
    Caption = 'Nr ore calc:'
  end
  object Label14: TLabel
    Left = 16
    Top = 104
    Width = 53
    Height = 13
    Caption = 'Facultatea:'
  end
  object Label15: TLabel
    Left = 16
    Top = 208
    Width = 49
    Height = 13
    Caption = 'Coef Curs:'
  end
  object Label16: TLabel
    Left = 144
    Top = 208
    Width = 66
    Height = 13
    Caption = 'Coef Seminar:'
  end
  object Label17: TLabel
    Left = 272
    Top = 208
    Width = 73
    Height = 13
    Caption = 'Coef Laborator:'
  end
  object Label18: TLabel
    Left = 408
    Top = 208
    Width = 61
    Height = 13
    Caption = 'Coef Proiect:'
  end
  object DBNavigator1: TDBNavigator
    Left = 16
    Top = 16
    Width = 232
    Height = 25
    DataSource = DataSource1
    VisibleButtons = [nbFirst, nbPrior, nbNext, nbLast, nbInsert, nbDelete, nbPost, nbCancel]
    TabOrder = 0
    OnClick = DBNavigator1Click
  end
  object DBEdit1: TDBEdit
    Left = 471
    Top = 72
    Width = 42
    Height = 21
    DataField = 'disciplina'
    DataSource = DataSource1
    TabOrder = 1
    Visible = False
    OnChange = DBEdit1Change
  end
  object DBEdit3: TDBEdit
    Left = 343
    Top = 104
    Width = 41
    Height = 21
    DataField = 'seria'
    DataSource = DataSource1
    TabOrder = 5
  end
  object DBEdit4: TDBEdit
    Left = 87
    Top = 144
    Width = 41
    Height = 21
    DataField = 'nr_studenti'
    DataSource = DataSource1
    TabOrder = 6
  end
  object DBEdit5: TDBEdit
    Left = 215
    Top = 144
    Width = 41
    Height = 21
    DataField = 'nr_gr'
    DataSource = DataSource1
    TabOrder = 7
  end
  object DBEdit6: TDBEdit
    Left = 351
    Top = 144
    Width = 41
    Height = 21
    DataField = 'nr_sgr'
    DataSource = DataSource1
    TabOrder = 8
  end
  object DBEdit8: TDBEdit
    Left = 87
    Top = 176
    Width = 41
    Height = 21
    DataField = 'c'
    DataSource = DataSource1
    TabOrder = 10
  end
  object DBEdit9: TDBEdit
    Left = 215
    Top = 176
    Width = 41
    Height = 21
    DataField = 's'
    DataSource = DataSource1
    TabOrder = 11
  end
  object DBEdit10: TDBEdit
    Left = 351
    Top = 176
    Width = 41
    Height = 21
    DataField = 'l'
    DataSource = DataSource1
    TabOrder = 12
  end
  object DBEdit11: TDBEdit
    Left = 479
    Top = 176
    Width = 41
    Height = 21
    DataField = 'p'
    DataSource = DataSource1
    TabOrder = 13
  end
  object DBEdit12: TDBEdit
    Left = 87
    Top = 240
    Width = 41
    Height = 21
    DataField = 'fv'
    DataSource = DataSource1
    TabOrder = 18
  end
  object DBEdit13: TDBEdit
    Left = 215
    Top = 240
    Width = 41
    Height = 21
    DataField = 'nr_ore_cc'
    DataSource = DataSource1
    TabOrder = 19
  end
  object d: TComboBox
    Left = 88
    Top = 72
    Width = 297
    Height = 21
    ItemHeight = 13
    TabOrder = 2
    Text = 'Alegeti disciplina'
    OnChange = dChange
  end
  object DBEdit14: TDBEdit
    Left = 87
    Top = 104
    Width = 41
    Height = 21
    DataField = 'facultatea'
    DataSource = DataSource1
    TabOrder = 3
  end
  object DBEdit15: TDBEdit
    Left = 87
    Top = 208
    Width = 41
    Height = 21
    DataField = 'xc'
    DataSource = DataSource1
    TabOrder = 14
  end
  object DBEdit16: TDBEdit
    Left = 215
    Top = 208
    Width = 41
    Height = 21
    DataField = 'xs'
    DataSource = DataSource1
    TabOrder = 15
  end
  object DBEdit17: TDBEdit
    Left = 351
    Top = 208
    Width = 41
    Height = 21
    DataField = 'xl'
    DataSource = DataSource1
    TabOrder = 16
  end
  object DBEdit18: TDBEdit
    Left = 479
    Top = 208
    Width = 41
    Height = 21
    DataField = 'xp'
    DataSource = DataSource1
    TabOrder = 17
  end
  object DBComboBox1: TDBComboBox
    Left = 216
    Top = 104
    Width = 41
    Height = 21
    Style = csDropDownList
    DataField = 'an'
    DataSource = DataSource1
    ItemHeight = 13
    Items.Strings = (
      'I'
      'II'
      'III'
      'IV'
      'V'
      'VI')
    TabOrder = 4
  end
  object DBComboBox2: TDBComboBox
    Left = 479
    Top = 144
    Width = 41
    Height = 21
    Style = csDropDownList
    DataField = 'sem'
    DataSource = DataSource1
    ItemHeight = 13
    Items.Strings = (
      '1'
      '2')
    TabOrder = 9
  end
  object BitBtn1: TBitBtn
    Left = 392
    Top = 240
    Width = 66
    Height = 25
    Hint = 'Calculeaza nr. de ore'
    Caption = 'Calculeaza'
    ParentShowHint = False
    ShowHint = True
    TabOrder = 20
    OnClick = BitBtn1Click
  end
  object Button1: TBitBtn
    Left = 464
    Top = 240
    Width = 57
    Height = 25
    Cancel = True
    Caption = 'Exit'
    ParentShowHint = False
    ShowHint = True
    TabOrder = 21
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
    AfterPost = ADOTable1AfterPost
    TableName = 'nota'
    Left = 280
    Top = 16
  end
  object DataSource1: TDataSource
    DataSet = ADOTable1
    Left = 312
    Top = 16
  end
end
