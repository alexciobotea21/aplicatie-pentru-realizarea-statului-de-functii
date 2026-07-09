//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "grade.h"
#include "main.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_grade *F_grade;
//---------------------------------------------------------------------------
__fastcall TF_grade::TF_grade(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_grade::FormShow(TObject *Sender)
{
        ADOTable1->Open();
}
//---------------------------------------------------------------------------
void __fastcall TF_grade::FormClose(TObject *Sender, TCloseAction &Action)
{
        ADOTable1->Close();        
}
//---------------------------------------------------------------------------
void __fastcall TF_grade::Button1Click(TObject *Sender)
{
        Close();        
}
//---------------------------------------------------------------------------

