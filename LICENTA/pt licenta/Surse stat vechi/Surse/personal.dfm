object F_personal: TF_personal
  Left = 450
  Top = 235
  BorderIcons = [biSystemMenu, biMinimize]
  BorderStyle = bsSingle
  Caption = 'Personal didactic'
  ClientHeight = 185
  ClientWidth = 297
  Color = clBtnFace
  Constraints.MinHeight = 212
  Constraints.MinWidth = 305
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  FormStyle = fsStayOnTop
  OldCreateOrder = False
  Position = poScreenCenter
  OnClose = FormClose
  OnShow = FormShow
  PixelsPerInch = 96
  TextHeight = 13
  object Label1: TLabel
    Left = 16
    Top = 56
    Width = 34
    Height = 13
    Caption = 'Nume :'
  end
  object Label2: TLabel
    Left = 16
    Top = 88
    Width = 29
    Height = 13
    Caption = 'Grad :'
  end
  object Label3: TLabel
    Left = 168
    Top = 88
    Width = 51
    Height = 13
    Caption = 'Incadrare :'
  end
  object Label4: TLabel
    Left = 16
    Top = 120
    Width = 26
    Height = 13
    Caption = 'Titlu :'
  end
  object Label5: TLabel
    Left = 168
    Top = 120
    Width = 47
    Height = 13
    Caption = 'Vechime :'
  end
  object DBEdit2: TDBEdit
    Left = 88
    Top = 96
    Width = 33
    Height = 21
    DataField = 'grad'
    DataSource = DataSource1
    TabOrder = 9
    Visible = False
    OnChange = DBEdit2Change
  end
  object DBNavigator1: TDBNavigator
    Left = 16
    Top = 8
    Width = 264
    Height = 25
    DataSource = DataSource1
    VisibleButtons = [nbFirst, nbPrior, nbNext, nbLast, nbInsert, nbDelete, nbPost, nbCancel]
    TabOrder = 0
  end
  object DBEdit1: TDBEdit
    Left = 56
    Top = 56
    Width = 225
    Height = 21
    DataField = 'nume'
    DataSource = DataSource1
    TabOrder = 1
  end
  object DBEdit3: TDBEdit
    Left = 264
    Top = 96
    Width = 33
    Height = 21
    DataField = 'incadrare'
    DataSource = DataSource1
    TabOrder = 10
    Visible = False
    OnChange = DBEdit3Change
  end
  object DBEdit4: TDBEdit
    Left = 56
    Top = 120
    Width = 81
    Height = 21
    DataField = 'titlu'
    DataSource = DataSource1
    TabOrder = 4
  end
  object DBCheckBox1: TDBCheckBox
    Left = 16
    Top = 152
    Width = 61
    Height = 17
    Alignment = taLeftJustify
    Caption = 'Titular'
    Color = clBtnFace
    DataField = 'titular'
    DataSource = DataSource1
    ParentColor = False
    TabOrder = 6
    ValueChecked = 'True'
    ValueUnchecked = 'False'
  end
  object DBCheckBox2: TDBCheckBox
    Left = 120
    Top = 152
    Width = 61
    Height = 17
    Alignment = taLeftJustify
    Caption = 'Plecat'
    DataField = 'plecat'
    DataSource = DataSource1
    TabOrder = 7
    ValueChecked = 'True'
    ValueUnchecked = 'False'
  end
  object DBEdit5: TDBEdit
    Left = 224
    Top = 120
    Width = 57
    Height = 21
    DataField = 'vechime'
    DataSource = DataSource1
    TabOrder = 5
  end
  object DBCheckBox3: TDBCheckBox
    Left = 220
    Top = 152
    Width = 61
    Height = 17
    Alignment = taLeftJustify
    Caption = 'Vacant'
    DataField = 'vacant'
    DataSource = DataSource1
    TabOrder = 8
    ValueChecked = 'True'
    ValueUnchecked = 'False'
  end
  object g: TComboBox
    Left = 56
    Top = 88
    Width = 57
    Height = 21
    Style = csDropDownList
    ItemHeight = 13
    TabOrder = 2
    OnChange = gChange
  end
  object g2: TComboBox
    Left = 224
    Top = 88
    Width = 57
    Height = 21
    Style = csDropDownList
    ItemHeight = 13
    TabOrder = 3
    OnChange = g2Change
  end
  object ADOTable1: TADOTable
    Connection = F_main.ADOConnection1
    CursorType = ctStatic
    TableName = 'personal'
    Left = 216
    Top = 40
  end
  object DataSource1: TDataSource
    DataSet = ADOTable1
    Left = 248
    Top = 40
  end
end
