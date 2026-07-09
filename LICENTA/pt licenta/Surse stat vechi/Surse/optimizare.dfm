object F_optimizare: TF_optimizare
  Left = 228
  Top = 126
  BorderIcons = [biSystemMenu, biMinimize]
  BorderStyle = bsSingle
  Caption = 'Generarea si optimizarea solutiei'
  ClientHeight = 514
  ClientWidth = 569
  Color = clBtnFace
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  FormStyle = fsStayOnTop
  OldCreateOrder = False
  Position = poScreenCenter
  OnShow = FormShow
  PixelsPerInch = 96
  TextHeight = 13
  object Bevel1: TBevel
    Left = 264
    Top = 80
    Width = 137
    Height = 185
  end
  object Label1: TLabel
    Left = 272
    Top = 87
    Width = 81
    Height = 13
    Caption = 'Nr ore calculate: '
  end
  object Label_nr_ore_calculate: TLabel
    Left = 352
    Top = 87
    Width = 6
    Height = 13
    Caption = '0'
  end
  object Label_optimizat: TLabel
    Left = 312
    Top = 15
    Width = 6
    Height = 13
    Caption = '0'
    Visible = False
  end
  object Label2: TLabel
    Left = 256
    Top = 15
    Width = 49
    Height = 13
    Caption = 'Optimizat: '
    Visible = False
  end
  object Label3: TLabel
    Left = 272
    Top = 144
    Width = 72
    Height = 13
    Caption = 'Nr var implicite:'
  end
  object Label4: TLabel
    Left = 272
    Top = 112
    Width = 73
    Height = 13
    Caption = 'Nr var explicite:'
  end
  object Label13: TLabel
    Left = 16
    Top = 16
    Width = 168
    Height = 13
    Caption = 'Functia criteriu F(x1,x2,...,xn)'
    Font.Charset = DEFAULT_CHARSET
    Font.Color = clWindowText
    Font.Height = -11
    Font.Name = 'MS Sans Serif'
    Font.Style = [fsBold]
    ParentFont = False
  end
  object Label14: TLabel
    Left = 488
    Top = 46
    Width = 8
    Height = 13
    Caption = '='
    Font.Charset = DEFAULT_CHARSET
    Font.Color = clWindowText
    Font.Height = -11
    Font.Name = 'MS Sans Serif'
    Font.Style = [fsBold]
    ParentFont = False
  end
  object Label15: TLabel
    Left = 272
    Top = 176
    Width = 44
    Height = 13
    Caption = 'Nr iteratii:'
  end
  object Label17: TLabel
    Left = 272
    Top = 208
    Width = 61
    Height = 13
    Caption = 'Val max pt F:'
  end
  object Label18: TLabel
    Left = 272
    Top = 240
    Width = 25
    Height = 13
    Caption = 'Beta:'
  end
  object Panel1: TPanel
    Left = 16
    Top = 80
    Width = 233
    Height = 385
    Caption = 'Panel1'
    TabOrder = 7
    object Label5: TLabel
      Left = 56
      Top = 40
      Width = 20
      Height = 13
      Caption = 'G[k]'
    end
    object Label6: TLabel
      Left = 80
      Top = 40
      Width = 12
      Height = 13
      Caption = '<='
    end
    object Label7: TLabel
      Left = 128
      Top = 40
      Width = 12
      Height = 13
      Caption = '<='
    end
    object Label8: TLabel
      Left = 104
      Top = 40
      Width = 17
      Height = 13
      Caption = 'x[k]'
    end
    object Label9: TLabel
      Left = 144
      Top = 40
      Width = 20
      Height = 13
      Caption = 'H[k]'
    end
    object Label10: TLabel
      Left = 88
      Top = 16
      Width = 51
      Height = 13
      Caption = 'Restrictii'
      Font.Charset = DEFAULT_CHARSET
      Font.Color = clWindowText
      Font.Height = -11
      Font.Name = 'MS Sans Serif'
      Font.Style = [fsBold]
      ParentFont = False
    end
    object sg_restrictii: TStringGrid
      Left = 16
      Top = 56
      Width = 201
      Height = 281
      ColCount = 4
      DefaultRowHeight = 20
      RowCount = 9
      Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRangeSelect, goColSizing, goEditing]
      TabOrder = 0
      OnSelectCell = sg_restrictiiSelectCell
      ColWidths = (
        18
        62
        29
        64)
    end
    object Edit4: TEdit
      Left = 16
      Top = 352
      Width = 201
      Height = 21
      ReadOnly = True
      TabOrder = 1
    end
  end
  object BitBtn1: TBitBtn
    Left = 480
    Top = 479
    Width = 75
    Height = 25
    Hint = 'Porneste procesul de verificare si optimizare a solutiei.'
    Caption = 'Optimizeaza'
    ParentShowHint = False
    ShowHint = True
    TabOrder = 11
    OnClick = BitBtn1Click
  end
  object Edit_var_implicite: TEdit
    Tag = 2
    Left = 352
    Top = 140
    Width = 41
    Height = 21
    TabOrder = 3
    OnChange = Edit_var_Change
  end
  object Edit_var_explicite: TEdit
    Tag = 1
    Left = 352
    Top = 108
    Width = 41
    Height = 21
    TabOrder = 2
    OnChange = Edit_var_Change
  end
  object functia: TMemo
    Left = 16
    Top = 40
    Width = 465
    Height = 25
    Font.Charset = DEFAULT_CHARSET
    Font.Color = clBlue
    Font.Height = -11
    Font.Name = 'MS Sans Serif'
    Font.Style = []
    ParentFont = False
    TabOrder = 1
  end
  object Panel2: TPanel
    Left = 264
    Top = 280
    Width = 137
    Height = 185
    Caption = 'Panel1'
    TabOrder = 9
    object Label16: TLabel
      Left = 24
      Top = 8
      Width = 92
      Height = 13
      Caption = 'Complexul initial'
      Font.Charset = DEFAULT_CHARSET
      Font.Color = clWindowText
      Font.Height = -11
      Font.Name = 'MS Sans Serif'
      Font.Style = [fsBold]
      ParentFont = False
    end
    object sg_complex_initial: TStringGrid
      Left = 16
      Top = 32
      Width = 105
      Height = 137
      ColCount = 2
      DefaultRowHeight = 20
      RowCount = 6
      Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRangeSelect, goEditing]
      TabOrder = 0
      ColWidths = (
        18
        62)
    end
  end
  object Panel3: TPanel
    Left = 416
    Top = 280
    Width = 137
    Height = 185
    Caption = 'Panel1'
    TabOrder = 12
    object Label11: TLabel
      Left = 48
      Top = 8
      Width = 40
      Height = 13
      Caption = 'Solutie'
      Font.Charset = DEFAULT_CHARSET
      Font.Color = clWindowText
      Font.Height = -11
      Font.Name = 'MS Sans Serif'
      Font.Style = [fsBold]
      ParentFont = False
    end
    object sg_solutie: TStringGrid
      Left = 16
      Top = 32
      Width = 105
      Height = 137
      ColCount = 2
      DefaultRowHeight = 20
      RowCount = 6
      Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRangeSelect, goEditing]
      TabOrder = 0
      ColWidths = (
        18
        62)
    end
  end
  object Panel4: TPanel
    Left = 416
    Top = 80
    Width = 137
    Height = 185
    Caption = 'Panel1'
    TabOrder = 8
    object Label12: TLabel
      Left = 32
      Top = 8
      Width = 70
      Height = 13
      Caption = 'Var implicite'
      Font.Charset = DEFAULT_CHARSET
      Font.Color = clWindowText
      Font.Height = -11
      Font.Name = 'MS Sans Serif'
      Font.Style = [fsBold]
      ParentFont = False
    end
    object sg_var_implicite: TStringGrid
      Left = 16
      Top = 32
      Width = 105
      Height = 137
      ColCount = 2
      DefaultRowHeight = 20
      RowCount = 4
      Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRangeSelect, goEditing]
      TabOrder = 0
      ColWidths = (
        18
        79)
    end
  end
  object Edit1: TEdit
    Left = 504
    Top = 40
    Width = 49
    Height = 21
    ReadOnly = True
    TabOrder = 16
  end
  object Edit_nr_iteratii: TEdit
    Tag = 3
    Left = 352
    Top = 172
    Width = 41
    Height = 21
    TabOrder = 4
    OnChange = Edit_var_Change
  end
  object Edit_max_f: TEdit
    Tag = 4
    Left = 352
    Top = 204
    Width = 41
    Height = 21
    TabOrder = 5
    OnChange = Edit_var_Change
  end
  object Edit_beta: TEdit
    Tag = 5
    Left = 352
    Top = 236
    Width = 41
    Height = 21
    TabOrder = 6
    OnChange = Edit_var_Change
  end
  object BitBtn3: TBitBtn
    Left = 16
    Top = 480
    Width = 75
    Height = 25
    Hint = 'Salveaza configuratia in baza de date.'
    Caption = 'Salveaza'
    ParentShowHint = False
    ShowHint = True
    TabOrder = 10
    OnClick = BitBtn3Click
  end
  object BitBtn2: TBitBtn
    Left = 400
    Top = 480
    Width = 75
    Height = 25
    Hint = 'Reincarca datele din baza si reface structura initiala.'
    Caption = 'Reset'
    ParentShowHint = False
    ShowHint = True
    TabOrder = 15
    OnClick = BitBtn2Click
  end
  object BitBtn4: TBitBtn
    Left = 192
    Top = 8
    Width = 25
    Height = 25
    Hint = 'Construieste expresia functiei F'
    Caption = 'F'
    Font.Charset = DEFAULT_CHARSET
    Font.Color = clWindowText
    Font.Height = -11
    Font.Name = 'MS Sans Serif'
    Font.Style = [fsBold]
    ParentFont = False
    ParentShowHint = False
    ShowHint = True
    TabOrder = 0
    OnClick = BitBtn4Click
  end
  object BitBtn5: TBitBtn
    Left = 96
    Top = 480
    Width = 89
    Height = 25
    Hint = 'Salveaza solutia in baza de date.'
    Caption = 'Salveaza solutia'
    ParentShowHint = False
    ShowHint = True
    TabOrder = 13
    OnClick = BitBtn5Click
  end
  object BitBtn6: TBitBtn
    Left = 368
    Top = 480
    Width = 25
    Height = 25
    Hint = 'Calculeaza  F(0)'
    Caption = 'F0'
    Font.Charset = DEFAULT_CHARSET
    Font.Color = clWindowText
    Font.Height = -11
    Font.Name = 'MS Sans Serif'
    Font.Style = [fsBold]
    ParentFont = False
    ParentShowHint = False
    ShowHint = True
    TabOrder = 14
    OnClick = BitBtn6Click
  end
  object q: TADOQuery
    Connection = F_main.ADOConnection1
    Parameters = <>
    Left = 320
    Top = 8
  end
end
