//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "raport.h"
#include "main.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_raport *F_raport;
//---------------------------------------------------------------------------
__fastcall TF_raport::TF_raport(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
