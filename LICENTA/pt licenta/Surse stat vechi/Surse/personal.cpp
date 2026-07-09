//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "personal.h"
#include "main.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_personal *F_personal;
//---------------------------------------------------------------------------
__fastcall TF_personal::TF_personal(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_personal::FormShow(TObject *Sender)
{
        ADOTable1->Open();
        tgr.clear();
        TADOQuery *q=new TADOQuery(NULL);
        q->Connection=F_main->ADOConnection1;
        q->SQL->Clear();
        q->SQL->Add("SELECT * FROM grade");
        q->Open();
        while(!q->Eof)
        {
                g->AddItem(q->FieldByName("grad")->AsString,NULL);
                g2->AddItem(q->FieldByName("grad")->AsString,NULL);
                tgr.push_back(q->FieldByName("id")->AsInteger);
                q->Next();
        }
        q->Close();
        g->ItemIndex=0;
        g2->ItemIndex=0;
        delete q;
}
//---------------------------------------------------------------------------
void __fastcall TF_personal::FormClose(TObject *Sender,
      TCloseAction &Action)
{
        ADOTable1->Close();        
}
//---------------------------------------------------------------------------
void __fastcall TF_personal::gChange(TObject *Sender)
{
        if(DBEdit2->Text!=IntToStr(tgr[g->ItemIndex]))
                DBEdit2->Text=IntToStr(tgr[g->ItemIndex]);
}
//---------------------------------------------------------------------------
void __fastcall TF_personal::g2Change(TObject *Sender)
{
        if(DBEdit3->Text!=IntToStr(tgr[g2->ItemIndex]))
                DBEdit3->Text=IntToStr(tgr[g2->ItemIndex]);
}
//---------------------------------------------------------------------------
void __fastcall TF_personal::DBEdit2Change(TObject *Sender)
{
        if(DBEdit2->Text=="" || tgr.size()==0) return;
        int val=-1;
        try{
                val=DBEdit2->Text.ToInt();
        }catch(...){};
        if(val!=tgr[g->ItemIndex])
        {
                if(val==-1) {g->ItemIndex=-1;return;}
                int i;
                for (i=0;i<(int)tgr.size();i++)
                        if(tgr[i]==val) break;
                if(i!=(int)tgr.size())
                        g->ItemIndex=i;
                else
                        g->ItemIndex=-1;
        }
}
//---------------------------------------------------------------------------
void __fastcall TF_personal::DBEdit3Change(TObject *Sender)
{
        if(DBEdit3->Text=="" || tgr.size()==0) return;
        int val=-1;
        try{
                val=DBEdit3->Text.ToInt();
        }catch(...){};
        if(val!=tgr[g2->ItemIndex])
        {
                if(val==-1) {g2->ItemIndex=-1;return;}
                int i;
                for (i=0;i<(int)tgr.size();i++)
                        if(tgr[i]==val) break;
                if(i!=(int)tgr.size())
                        g2->ItemIndex=i;
                else
                        g2->ItemIndex=-1;
        }
}
//---------------------------------------------------------------------------

