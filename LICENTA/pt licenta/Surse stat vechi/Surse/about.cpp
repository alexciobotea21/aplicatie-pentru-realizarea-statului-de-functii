//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "about.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_about *F_about;
//---------------------------------------------------------------------------
__fastcall TF_about::TF_about(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_about::SpeedButton1Click(TObject *Sender)
{
        Close();
}
//---------------------------------------------------------------------------
