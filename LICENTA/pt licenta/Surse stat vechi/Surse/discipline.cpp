//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop
#include "discipline.h"
#include "main.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_discipline *F_discipline;
//---------------------------------------------------------------------------
__fastcall TF_discipline::TF_discipline(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------

void __fastcall TF_discipline::FormShow(TObject *Sender)
{
        ADOTable1->Open();        
}
//---------------------------------------------------------------------------
void __fastcall TF_discipline::FormClose(TObject *Sender,
      TCloseAction &Action)
{
        ADOTable1->Close();
}
//---------------------------------------------------------------------------
void __fastcall TF_discipline::Button1Click(TObject *Sender)
{
        Close();
}
//---------------------------------------------------------------------------

