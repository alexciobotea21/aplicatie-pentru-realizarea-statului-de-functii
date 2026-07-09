//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "setari.h"
#include "main.h"
#include "grade.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_setari *F_setari;
//---------------------------------------------------------------------------
__fastcall TF_setari::TF_setari(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_setari::FormShow(TObject *Sender)
{
        ADOTable1->Open();
        ADOTable2->Open();        
}
//---------------------------------------------------------------------------
void TF_setari::actualizeaza()
{
        TADOQuery *q=new TADOQuery(NULL);
        TADOQuery *q1=new TADOQuery(NULL);
        q->Connection=F_main->ADOConnection1;
        q1->Connection=F_main->ADOConnection1;
        q->SQL->Add("SELECT id FROM grade");
        q->Open();
        while (!q->Eof)
        {
                bool update=false;
                String fizic, fizic_plecat, transformat,vacant;
                q1->SQL->Clear();
                q1->SQL->Add("SELECT * FROM distributie_posturi WHERE tip="+q->FieldByName("id")->AsString);
                q1->Open();
                if(!q1->Eof) update=true;
                q1->Close();

                // fizic
                q1->SQL->Clear();
                q1->SQL->Add("SELECT Count(id) AS nr FROM personal WHERE grad="
                                +q->FieldByName("id")->AsString+" AND incadrare="+q->FieldByName("id")->AsString
                                +" AND plecat=0");
                q1->Open();
                fizic=q1->FieldByName("nr")->AsString;
                q1->Close();
                // transformat
                q1->SQL->Clear();
                q1->SQL->Add("SELECT Count(id) AS nr FROM personal WHERE grad="
                                +q->FieldByName("id")->AsString+" AND incadrare<>"+q->FieldByName("id")->AsString
                                +" AND plecat=0");
                q1->Open();
                transformat=q1->FieldByName("nr")->AsString;
                q1->Close();
                // fizic_plecat
                q1->SQL->Clear();
                q1->SQL->Add("SELECT Count(id) AS nr FROM personal WHERE grad="
                                +q->FieldByName("id")->AsString+" AND plecat=-1");
                q1->Open();
                fizic_plecat=q1->FieldByName("nr")->AsString;
                q1->Close();
                // vacant
                q1->SQL->Clear();
                q1->SQL->Add("SELECT Count(id) AS nr FROM personal WHERE grad="
                                +q->FieldByName("id")->AsString+" AND vacant=-1");
                q1->Open();
                vacant=q1->FieldByName("nr")->AsString;
                q1->Close();

                q1->SQL->Clear();
                if(update)
                        q1->SQL->Add("UPDATE distributie_posturi SET fizic="+fizic+", fizic_plecat="+fizic_plecat
                                +", transformat="+transformat+", vacant="+vacant+" WHERE tip="
                                +q->FieldByName("id")->AsString);
                else
                        q1->SQL->Add("INSERT INTO distributie_posturi (tip,fizic,fizic_plecat,transformat,vacant) VALUES ("+
                                        q->FieldByName("id")->AsString+","+fizic+","+fizic_plecat+","+transformat+","+vacant+")");
                q1->ExecSQL();

                q->Next();
        }
        q->Close();
        delete q1;
        delete q;
        ADOTable2->Requery();
        ADOTable2->Refresh();
        ShowMessage("Actualizarea s-a incheiat cu succes!");
}
//---------------------------------------------------------------------------
void __fastcall TF_setari::FormClose(TObject *Sender, TCloseAction &Action)
{
        ADOTable1->Close();
        ADOTable2->Close();
}
//---------------------------------------------------------------------------
void __fastcall TF_setari::BitBtn2Click(TObject *Sender)
{
        F_grade->ShowModal();
}
//---------------------------------------------------------------------------
void __fastcall TF_setari::BitBtn1Click(TObject *Sender)
{
        actualizeaza();        
}
//---------------------------------------------------------------------------

