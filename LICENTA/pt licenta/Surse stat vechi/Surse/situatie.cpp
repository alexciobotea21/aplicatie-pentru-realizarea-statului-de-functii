//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "situatie.h"
#include "main.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_situatie *F_situatie;
//---------------------------------------------------------------------------
__fastcall TF_situatie::TF_situatie(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_situatie::FormShow(TObject *Sender)
{
        get_sol();
        lista->RowCount=2;
        TStringList *header=new TStringList();
        header->CommaText=",Fizic,Plecat,Transformat,Vacant,Optim,Dif";
        lista->Rows[0]=header;
        delete header;
        q->SQL->Clear();
        q->SQL->Add("SELECT grade.grad, distributie_posturi.fizic, distributie_posturi.fizic_plecat, ");
        q->SQL->Add("distributie_posturi.transformat, distributie_posturi.vacant ");
        q->SQL->Add("FROM distributie_posturi INNER JOIN grade ON distributie_posturi.tip = grade.id");
        q->Open();
        int i=1;
        while (!q->Eof)
        {
                int dif=0;
                lista->Cells[0][i]=q->FieldByName("grad")->AsString;
                lista->Cells[1][i]=q->FieldByName("fizic")->AsString;
                lista->Cells[2][i]=q->FieldByName("fizic_plecat")->AsString;
                lista->Cells[3][i]=q->FieldByName("transformat")->AsString;
                lista->Cells[4][i]=q->FieldByName("vacant")->AsString;
                dif+=q->FieldByName("fizic")->AsInteger;
                dif+=q->FieldByName("fizic_plecat")->AsInteger;
                dif+=q->FieldByName("transformat")->AsInteger;
                dif+=q->FieldByName("vacant")->AsInteger;
                dif=sol[i]-dif;
                lista->Cells[5][i]=sol[i];
                lista->Cells[6][i]=dif;
                i++;
                q->Next();
                if(!q->Eof)
                        lista->RowCount++;
        }
        q->Close();
}
//---------------------------------------------------------------------------
void TF_situatie::get_sol()
{
        n=0;
        sol.clear();
        sol.push_back(0);
        q->SQL->Clear();
        q->SQL->Add("SELECT config.value FROM config WHERE config.key like 'var_explicite'");
        q->Open();
        if(!q->Eof)
                n=q->FieldByName("value")->AsInteger;
        q->Close();
        for (int i=1;i<=n;i++)
        {
                q->SQL->Clear();
                q->SQL->Add("SELECT config.value FROM config WHERE config.key like 'x"+IntToStr(i)+"'");
                q->Open();
                if(!q->Eof)
                        sol.push_back(q->FieldByName("value")->AsInteger);
                else
                        sol.push_back(0);
                q->Close();
        }
}
//---------------------------------------------------------------------------
