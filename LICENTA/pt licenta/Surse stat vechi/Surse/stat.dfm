object F_stat: TF_stat
  Left = 173
  Top = 153
  Width = 813
  Height = 445
  Caption = 'Stat de functiuni'
  Color = clBtnFace
  Constraints.MinHeight = 380
  Constraints.MinWidth = 690
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  FormStyle = fsStayOnTop
  OldCreateOrder = False
  Position = poDesktopCenter
  Scaled = False
  OnShow = FormShow
  PixelsPerInch = 96
  TextHeight = 13
  object Splitter1: TSplitter
    Left = 161
    Top = 0
    Width = 8
    Height = 418
    Cursor = crHSplit
    Beveled = True
  end
  object Splitter2: TSplitter
    Left = 634
    Top = 0
    Width = 9
    Height = 418
    Cursor = crHSplit
    Align = alRight
    Beveled = True
  end
  object GroupBox2: TGroupBox
    Left = 643
    Top = 0
    Width = 162
    Height = 418
    Align = alRight
    Caption = 'Nota'
    Constraints.MinWidth = 160
    TabOrder = 1
    DesignSize = (
      162
      418)
    object d: TComboBox
      Left = 9
      Top = 21
      Width = 145
      Height = 21
      ItemHeight = 13
      TabOrder = 0
      Text = 'Alegeti disciplina'
      OnChange = dChange
    end
    object t: TTabControl
      Left = 2
      Top = 266
      Width = 158
      Height = 150
      Align = alBottom
      TabOrder = 1
      Tabs.Strings = (
        'C'
        'S'
        'L'
        'P')
      TabIndex = 0
      TabWidth = 30
      OnChange = tChange
      object Label9: TLabel
        Left = 8
        Top = 40
        Width = 60
        Height = 13
        Caption = 'Nr ore libere:'
      end
      object Label10: TLabel
        Left = 8
        Top = 56
        Width = 55
        Height = 13
        Caption = 'Nr ore total:'
      end
      object Label_ore_free: TLabel
        Left = 80
        Top = 40
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_ore_total: TLabel
        Left = 80
        Top = 56
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label11: TLabel
        Left = 8
        Top = 80
        Width = 77
        Height = 13
        Caption = 'Ore de adaugat:'
      end
      object o: TComboBox
        Left = 96
        Top = 77
        Width = 46
        Height = 21
        ItemHeight = 13
        TabOrder = 0
      end
      object BitBtn1: TBitBtn
        Left = 40
        Top = 112
        Width = 75
        Height = 25
        Caption = 'Adauga ore'
        TabOrder = 1
        OnClick = BitBtn1Click
      end
    end
    object GroupBox4: TGroupBox
      Left = 2
      Top = 48
      Width = 158
      Height = 150
      Anchors = [akLeft, akTop, akRight]
      Caption = 'Detalii disciplina'
      TabOrder = 2
      object Label5: TLabel
        Left = 8
        Top = 32
        Width = 54
        Height = 13
        Caption = 'Nr studenti:'
      end
      object Label6: TLabel
        Left = 8
        Top = 48
        Width = 41
        Height = 13
        Caption = 'Nr gupe:'
      end
      object Label7: TLabel
        Left = 8
        Top = 64
        Width = 65
        Height = 13
        Caption = 'Nr semigrupe:'
      end
      object Label8: TLabel
        Left = 8
        Top = 80
        Width = 43
        Height = 13
        Caption = 'Ore curs:'
      end
      object Label_nr_studenti: TLabel
        Left = 80
        Top = 32
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_nr_gr: TLabel
        Left = 80
        Top = 48
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_nr_sgr: TLabel
        Left = 80
        Top = 64
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_c: TLabel
        Left = 80
        Top = 80
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label13: TLabel
        Left = 8
        Top = 96
        Width = 59
        Height = 13
        Caption = 'Ore seminar:'
      end
      object Label_s: TLabel
        Left = 80
        Top = 96
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label15: TLabel
        Left = 8
        Top = 112
        Width = 64
        Height = 13
        Caption = 'Ore laborator:'
      end
      object Label_l: TLabel
        Left = 80
        Top = 112
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label17: TLabel
        Left = 8
        Top = 128
        Width = 55
        Height = 13
        Caption = 'Ore proiect:'
      end
      object Label_p: TLabel
        Left = 80
        Top = 128
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label19: TLabel
        Left = 8
        Top = 16
        Width = 51
        Height = 13
        Caption = 'An / Serie:'
      end
      object Label_an_serie: TLabel
        Left = 80
        Top = 16
        Width = 3
        Height = 13
        Caption = '-'
      end
    end
  end
  object GroupBox1: TGroupBox
    Left = 0
    Top = 0
    Width = 161
    Height = 418
    Align = alLeft
    Caption = 'Personal'
    Constraints.MinWidth = 160
    TabOrder = 0
    object ListBox1: TListBox
      Left = 2
      Top = 15
      Width = 157
      Height = 216
      Align = alClient
      ItemHeight = 13
      TabOrder = 0
      OnClick = ListBox1Click
      OnDblClick = ListBox1DblClick
    end
    object GroupBox3: TGroupBox
      Left = 2
      Top = 231
      Width = 157
      Height = 136
      Align = alBottom
      Caption = 'Detalii personal'
      TabOrder = 1
      object Label1: TLabel
        Left = 8
        Top = 32
        Width = 26
        Height = 13
        Caption = 'Grad:'
      end
      object Label2: TLabel
        Left = 8
        Top = 48
        Width = 48
        Height = 13
        Caption = 'Incadrare:'
      end
      object Label3: TLabel
        Left = 8
        Top = 80
        Width = 32
        Height = 13
        Caption = 'Titular:'
      end
      object Label4: TLabel
        Left = 8
        Top = 96
        Width = 33
        Height = 13
        Caption = 'Plecat:'
      end
      object Label_grad: TLabel
        Left = 60
        Top = 32
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_incadrare: TLabel
        Left = 60
        Top = 48
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_titular: TLabel
        Left = 60
        Top = 80
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_plecat: TLabel
        Left = 60
        Top = 96
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label20: TLabel
        Left = 8
        Top = 112
        Width = 37
        Height = 13
        Caption = 'Vacant:'
      end
      object Label_vacant: TLabel
        Left = 60
        Top = 112
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label_t_n: TLabel
        Left = 8
        Top = 16
        Width = 3
        Height = 13
        Caption = '-'
      end
      object Label21: TLabel
        Left = 8
        Top = 64
        Width = 44
        Height = 13
        Caption = 'Vechime:'
      end
      object Label_vechime: TLabel
        Left = 60
        Top = 64
        Width = 3
        Height = 13
        Caption = '-'
      end
    end
    object GroupBox6: TGroupBox
      Left = 2
      Top = 367
      Width = 157
      Height = 49
      Align = alBottom
      Caption = 'Adauga post vacant'
      TabOrder = 2
      object tip_post: TComboBox
        Left = 8
        Top = 16
        Width = 105
        Height = 21
        ItemHeight = 13
        TabOrder = 0
      end
      object BitBtn3: TBitBtn
        Left = 120
        Top = 16
        Width = 29
        Height = 21
        Caption = 'Go'
        TabOrder = 1
        OnClick = BitBtn3Click
      end
    end
  end
  object GroupBox5: TGroupBox
    Left = 169
    Top = 0
    Width = 465
    Height = 418
    Align = alClient
    Caption = 'Stat'
    TabOrder = 2
    DesignSize = (
      465
      418)
    object Label_nume: TLabel
      Left = 24
      Top = 32
      Width = 47
      Height = 20
      Caption = 'Nume'
      Font.Charset = DEFAULT_CHARSET
      Font.Color = clWindowText
      Font.Height = -16
      Font.Name = 'MS Sans Serif'
      Font.Style = [fsBold]
      ParentFont = False
    end
    object Label12: TLabel
      Left = 24
      Top = 72
      Width = 26
      Height = 13
      Caption = 'Grad:'
    end
    object Label14: TLabel
      Left = 24
      Top = 88
      Width = 48
      Height = 13
      Caption = 'Incadrare:'
    end
    object Label16: TLabel
      Left = 216
      Top = 72
      Width = 71
      Height = 13
      Caption = 'Incarcare post:'
    end
    object Label_grad2: TLabel
      Left = 116
      Top = 72
      Width = 3
      Height = 13
      Caption = '-'
    end
    object Label_incadrare2: TLabel
      Left = 116
      Top = 88
      Width = 3
      Height = 13
      Caption = '-'
    end
    object Label_incarcare_post: TLabel
      Left = 316
      Top = 72
      Width = 3
      Height = 13
      Caption = '-'
    end
    object Label18: TLabel
      Left = 216
      Top = 88
      Width = 93
      Height = 13
      Caption = 'Incarcare post max:'
    end
    object Label_incarcare_post_max: TLabel
      Left = 316
      Top = 88
      Width = 3
      Height = 13
      Caption = '-'
    end
    object lista: TStringGrid
      Left = 24
      Top = 136
      Width = 423
      Height = 225
      Anchors = [akLeft, akTop, akRight, akBottom]
      ColCount = 8
      FixedCols = 0
      RowCount = 2
      Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRangeSelect, goColSizing]
      TabOrder = 0
      OnSelectCell = listaSelectCell
      ColWidths = (
        37
        77
        61
        51
        58
        49
        55
        2)
    end
    object BitBtn2: TBitBtn
      Left = 372
      Top = 379
      Width = 75
      Height = 25
      Anchors = [akRight, akBottom]
      Caption = 'Sterge ore'
      TabOrder = 1
      OnClick = BitBtn2Click
    end
    object BitBtn4: TBitBtn
      Left = 24
      Top = 379
      Width = 75
      Height = 25
      Anchors = [akLeft, akBottom]
      Caption = 'Situatie'
      TabOrder = 2
      OnClick = BitBtn4Click
    end
  end
end
