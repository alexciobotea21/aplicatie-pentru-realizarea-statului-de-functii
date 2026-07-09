object F_situatie: TF_situatie
  Left = 313
  Top = 240
  BorderIcons = [biSystemMenu, biMinimize]
  BorderStyle = bsDialog
  Caption = 'Situatie stat de functiuni'
  ClientHeight = 177
  ClientWidth = 401
  Color = clBtnFace
  Font.Charset = DEFAULT_CHARSET
  Font.Color = clWindowText
  Font.Height = -11
  Font.Name = 'MS Sans Serif'
  Font.Style = []
  FormStyle = fsStayOnTop
  OldCreateOrder = False
  OnShow = FormShow
  PixelsPerInch = 96
  TextHeight = 13
  object lista: TStringGrid
    Left = 16
    Top = 16
    Width = 369
    Height = 137
    BorderStyle = bsNone
    Color = clBtnFace
    ColCount = 7
    DefaultColWidth = 50
    DefaultRowHeight = 20
    Options = [goFixedVertLine, goFixedHorzLine, goVertLine, goHorzLine, goRangeSelect, goColSizing]
    TabOrder = 0
    ColWidths = (
      50
      45
      46
      63
      49
      46
      46)
  end
  object q: TADOQuery
    Connection = F_main.ADOConnection1
    Parameters = <>
    Left = 256
    Top = 96
  end
end
