//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "nota.h"
#include "main.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_nota *F_nota;
bool modificat;
//---------------------------------------------------------------------------
__fastcall TF_nota::TF_nota(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::FormShow(TObject *Sender)
{
        ADOTable1->Open();
        modificat=false;
        d->Clear(); di.clear();
        d->Text="Alegeti disciplina";
        TADOQuery *q = new TADOQuery(NULL);
        q->Connection=F_main->ADOConnection1;
        q->SQL->Add("SELECT * FROM discipline");
        q->Open();
        while(!q->Eof)
        {
                d->AddItem(q->FieldByName("disciplina")->AsString,NULL);
                di.push_back(q->FieldByName("id")->AsInteger);
                q->Next();
        }
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::dChange(TObject *Sender)
{
        if(DBEdit1->Text!=IntToStr(di[d->ItemIndex]))
                DBEdit1->Text=IntToStr(di[d->ItemIndex]);
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::DBEdit1Change(TObject *Sender)
{
        if(DBEdit1->Text=="" || di.size()==0) return;
        int val=-1;
        try{
                val=DBEdit1->Text.ToInt();
        }catch(...){};
        if(val!=di[d->ItemIndex])
        {
                if(val==-1) {d->ItemIndex=-1;return;}
                int i;
                for (i=0;i<(int)di.size();i++)
                        if(di[i]==val) break;
                if(i!=(int)di.size())
                        d->ItemIndex=i;
                else
                        d->ItemIndex=-1;
        }
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::FormClose(TObject *Sender, TCloseAction &Action)
{
        if(modificat)
        {
                TADOQuery *q = new TADOQuery(NULL);
                q->Connection=F_main->ADOConnection1;
                q->SQL->Clear();
                q->SQL->Add("select Sum(nr_ore_cc) as total from nota");
                q->Open();
                int total=q->FieldByName("total")->AsInteger;
                q->Close();
                q->SQL->Clear();
                q->SQL->Add("update config set config.value='"+IntToStr(total)+"' where config.key like 'nr_ore_calculate'");
                q->ExecSQL();
                q->SQL->Clear();
                q->SQL->Add("update config set config.value='0' where config.key like 'optimizat'");
                q->ExecSQL();
                delete q;
        }
        ADOTable1->Close();
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::ADOTable1AfterPost(TDataSet *DataSet)
{
        modificat=true;
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::BitBtn1Click(TObject *Sender)
{
        int total=-1;
        try{
                total=(StrToInt(DBEdit8->Text)*StrToFloat(DBEdit15->Text)+
                        StrToInt(DBEdit9->Text)*StrToFloat(DBEdit16->Text)*StrToInt(DBEdit5->Text)+
                        StrToInt(DBEdit10->Text)*StrToFloat(DBEdit17->Text)*StrToInt(DBEdit6->Text)+
                        StrToInt(DBEdit11->Text)*StrToFloat(DBEdit18->Text)*StrToInt(DBEdit5->Text))*14;
        }catch(...){}
        if(total<0) { ShowMessage("Nu am putut face calculul!"); return; }
        DBNavigator1->BtnClick(nbEdit);
        DBEdit13->Text=IntToStr(total);
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::Button1Click(TObject *Sender)
{
        Close();
}
//---------------------------------------------------------------------------
void __fastcall TF_nota::DBNavigator1Click(TObject *Sender,
      TNavigateBtn Button)
{
        if(Button==nbInsert)
        {
                DBEdit15->Text="2";
                DBEdit16->Text="1";
                DBEdit17->Text="1";
                DBEdit18->Text="1";
                d->ItemIndex=-1;
                d->Text="Alegeti disciplina";         
        }        
}
//---------------------------------------------------------------------------

