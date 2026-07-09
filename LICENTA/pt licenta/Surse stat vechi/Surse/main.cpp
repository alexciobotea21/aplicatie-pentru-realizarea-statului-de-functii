//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "main.h"
#include "personal.h"
#include "grade.h"
#include "setari.h"
#include "nota.h"
#include "discipline.h"
#include "optimizare.h"
#include "stat.h"
#include "situatie.h"
#include "raport.h"
#include "about.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_main *F_main;
bool mainerr=false;
//---------------------------------------------------------------------------
__fastcall TF_main::TF_main(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_main::FormCreate(TObject *Sender)
{
        AppPath=ExtractFilePath(ParamStr(0));
        DB_Path=AppPath+"db1.mdb";
        connect();
}
//---------------------------------------------------------------------------
void TF_main::connect()
{
	try
	{
                ADOConnection1->Close();
                ADOConnection1->ConnectionString="Provider=Microsoft.Jet.OLEDB.4.0;Data Source="+DB_Path+";Persist Security Info=False";
		ADOConnection1->Open();
	}
	catch(...)
	{
		ADOConnection1->Close();
                ShowMessage("Cannot find the database!");
                if (find_way->Execute())
                {
                        DB_Path=find_way->FileName;
                        ADOConnection1->ConnectionString="Provider=Microsoft.Jet.OLEDB.4.0;Data Source="+DB_Path+";Persist Security Info=False";
                        try{
                                ADOConnection1->Open();
                        }
                        catch (Exception &exception)
                        {
                        		Application->ShowException(&exception);
                                        mainerr=true;
                        }
                }
                else
                        mainerr=true;
        }
        if(!ADOConnection1->Connected)
                mainerr=true;
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Personal1Click(TObject *Sender)
{
        F_personal->ShowModal();        
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Grade1Click(TObject *Sender)
{
        F_grade->ShowModal();        
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Setari1Click(TObject *Sender)
{
        F_setari->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Nota1Click(TObject *Sender)
{
        F_nota->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Discipline1Click(TObject *Sender)
{
        F_discipline->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Optimizare1Click(TObject *Sender)
{
        F_optimizare->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Stat1Click(TObject *Sender)
{
        F_stat->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Situatie1Click(TObject *Sender)
{
        F_situatie->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Raport1Click(TObject *Sender)
{
        F_raport->ADOQuery1->Active=true;
        F_raport->Raport->Preview();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::Ajutor1Click(TObject *Sender)
{
       F_about->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_main::FormShow(TObject *Sender)
{
        F_about->ShowModal();
}
//---------------------------------------------------------------------------

