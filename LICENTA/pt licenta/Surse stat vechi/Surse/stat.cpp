//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop

#include "stat.h"
#include "main.h"
#include "control.h"
#include "situatie.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_stat *F_stat;
int nid,pid,lid;
TADOQuery *q;
//---------------------------------------------------------------------------
__fastcall TF_stat::TF_stat(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::FormShow(TObject *Sender)
{
        nid=pid=-1;
        p.clear(); tgr.clear();
        detalii(-1);    detalii2(-1);
        q = new TADOQuery(NULL);
        q->Connection=F_main->ADOConnection1;

        tip_post->Clear();
        q->SQL->Clear();
        q->SQL->Add("SELECT * FROM grade");
        q->Open();
        while(!q->Eof)
        {
                tip_post->AddItem(q->FieldByName("grad")->AsString,NULL);
                t_grade aux;
                aux.id=q->FieldByName("id")->AsInteger;
                aux.grad=q->FieldByName("grad")->AsString;
                tgr.push_back(aux);
                q->Next();
        }
        q->Close();
        tip_post->ItemIndex=0;
        q->SQL->Clear();
        q->SQL->Add("SELECT personal.id, personal.nume, personal.grad, personal.incadrare, personal.titlu,");
        q->SQL->Add("personal.vechime, personal.titular, personal.plecat, personal.vacant FROM personal ORDER BY personal.id");
        q->Open();
        while(!q->Eof)
        {

                personal aux;
                aux.id=q->FieldByName("id")->AsInteger;
                aux.nume=q->FieldByName("nume")->AsString;
                int poz=find_in_tgr(q->FieldByName("grad")->AsInteger);
                if(poz!=-1)
                        aux.grad=tgr[poz].grad;
                poz=find_in_tgr(q->FieldByName("incadrare")->AsInteger);
                if(poz!=-1)
                        aux.incadrare=tgr[poz].grad;
                aux.titlu=q->FieldByName("titlu")->AsString;
                aux.vechime=q->FieldByName("vechime")->AsInteger;
                aux.titular=q->FieldByName("titular")->AsBoolean;
                aux.plecat=q->FieldByName("plecat")->AsBoolean;
                aux.vacant=q->FieldByName("vacant")->AsBoolean;
                p.push_back(aux);
                ListBox1->AddItem(q->FieldByName("nume")->AsString,NULL);
                q->Next();
        }

        n.clear();
        d->Clear();
        d->Text="Alegeti disciplina";
        q->Close();
        q->SQL->Clear();
        q->SQL->Add("SELECT nota.id, discipline.cod, nota.an, nota.seria, nota.nr_studenti, nota.nr_gr, nota.nr_sgr, nota.c, nota.s, nota.l, nota.p, nota.xc, nota.xs, nota.xl, nota.xp");
        q->SQL->Add("FROM nota INNER JOIN discipline ON nota.disciplina = discipline.id");
        q->Open();
        while(!q->Eof)
        {
                nota aux;
                aux.id=q->FieldByName("id")->AsInteger;
                aux.cod=q->FieldByName("cod")->AsString;
                aux.an=q->FieldByName("an")->AsString;
                aux.seria=q->FieldByName("seria")->AsString;
                aux.nr_studenti=q->FieldByName("nr_studenti")->AsInteger;
                aux.nr_gr=q->FieldByName("nr_gr")->AsInteger;
                aux.nr_sgr=q->FieldByName("nr_sgr")->AsInteger;
                aux.c=q->FieldByName("c")->AsInteger;
                aux.s=q->FieldByName("s")->AsInteger;
                aux.l=q->FieldByName("l")->AsInteger;
                aux.p=q->FieldByName("p")->AsInteger;
                aux.xc=q->FieldByName("xc")->AsInteger;
                aux.xs=q->FieldByName("xs")->AsInteger;
                aux.xl=q->FieldByName("xl")->AsInteger;
                aux.xp=q->FieldByName("xp")->AsInteger;
                aux.c_free=aux.c_total=aux.c;
                aux.s_free=aux.s_total=aux.s*aux.nr_gr;
                aux.l_free=aux.l_total=aux.l*aux.nr_sgr;
                aux.p_free=aux.p_total=aux.p*aux.nr_gr;
                n.push_back(aux);
                d->AddItem(aux.cod+" ("+aux.seria+")",NULL);
                q->Next();
        }
        q->Close();
        q->SQL->Clear();
        q->SQL->Add("SELECT id_nota, tip, Sum(nr_gr) AS SumOfnr_gr, Sum(nr_sgr) AS SumOfnr_sgr, Sum(nr_ore) AS SumOfnr_ore FROM stat GROUP BY id_nota, tip");
        q->Open();
        while(!q->Eof)
        {
                int ii=-1;
                for(int i=0;i<(int)n.size();i++)
                        if(n[i].id==q->FieldByName("id_nota")->AsInteger)
                        {
                                ii=i; break;
                        }
                if(ii!=-1)
                {
                        if(q->FieldByName("tip")->AsString=="C")
                                n[ii].c_free -= q->FieldByName("SumOfnr_ore")->AsInteger;
                        if(q->FieldByName("tip")->AsString=="S")
                                n[ii].s_free -= q->FieldByName("SumOfnr_gr")->AsInteger;
                        if(q->FieldByName("tip")->AsString=="L")
                                n[ii].l_free -= q->FieldByName("SumOfnr_sgr")->AsInteger;
                        if(q->FieldByName("tip")->AsString=="P")
                                n[ii].p_free -= q->FieldByName("SumOfnr_gr")->AsInteger;
                }
                q->Next();
        }
        q->Close();
        TStringList *header=new TStringList();
        header->CommaText="Tip,Disciplina,An/Serie,Grupe,Semigrupe,NrOre,Media,Id";
        lista->Rows[0]=header;
        delete header;
}
//---------------------------------------------------------------------------
void TF_stat::detalii(int id)
{
        if(id>-1)
        {
                Label_t_n->Caption=p[id].titlu+" "+p[id].nume;
                Label_grad->Caption=p[id].grad;
                Label_incadrare->Caption=p[id].incadrare;
                Label_vechime->Caption=IntToStr(p[id].vechime);
                if(p[id].titular)
                        Label_titular->Caption="da";
                else
                        Label_titular->Caption="nu";
                if(p[id].plecat)
                        Label_plecat->Caption="da";
                else
                        Label_plecat->Caption="nu";
                if(p[id].vacant)
                        Label_vacant->Caption="da";
                else
                        Label_vacant->Caption="nu";
        }
        else
        {
                Label_t_n->Caption="-";
                Label_grad->Caption="-";
                Label_incadrare->Caption="-";
                Label_vechime->Caption="-";
                Label_titular->Caption="-";
                Label_plecat->Caption="-";
                Label_vacant->Caption="-";
                pid=-1;
        }
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::ListBox1Click(TObject *Sender)
{
        detalii(ListBox1->ItemIndex);
}
//---------------------------------------------------------------------------
void TF_stat::detalii2(int id)
{
        if(id>-1)
        {
                Label_an_serie->Caption=n[id].an+" / "+n[id].seria;
                Label_nr_studenti->Caption=IntToStr(n[id].nr_studenti);
                Label_nr_gr->Caption=IntToStr(n[id].nr_gr);
                Label_nr_sgr->Caption=IntToStr(n[id].nr_sgr);
                Label_c->Caption=IntToStr(n[id].c)+"...("+IntToStr(n[id].c_free)+"/"+IntToStr(n[id].c_total)+")";
                Label_s->Caption=IntToStr(n[id].s)+"...("+IntToStr(n[id].s_free)+"/"+IntToStr(n[id].s_total)+")";
                Label_l->Caption=IntToStr(n[id].l)+"...("+IntToStr(n[id].l_free)+"/"+IntToStr(n[id].l_total)+")";
                Label_p->Caption=IntToStr(n[id].p)+"...("+IntToStr(n[id].p_free)+"/"+IntToStr(n[id].p_total)+")";
                nid=id;
        }
        else
        {
                Label_an_serie->Caption="-";
                Label_nr_studenti->Caption="-";
                Label_nr_gr->Caption="-";
                Label_nr_sgr->Caption="-";
                Label_c->Caption="-";
                Label_s->Caption="-";
                Label_l->Caption="-";
                Label_p->Caption="-";
                nid=-1;
        }
        if(t->TabIndex==-1) t->TabIndex=0;
        tChange(NULL);
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::dChange(TObject *Sender)
{
        detalii2(d->ItemIndex);
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::tChange(TObject *Sender)
{
        if(nid==-1) return;
        switch(t->TabIndex)
        {
                case 0: Label_ore_free->Caption=IntToStr(n[nid].c_free);
                        Label_ore_total->Caption=IntToStr(n[nid].c_total);
                        break;
                case 1: Label_ore_free->Caption=IntToStr(n[nid].s_free);
                        Label_ore_total->Caption=IntToStr(n[nid].s_total);
                        break;
                case 2: Label_ore_free->Caption=IntToStr(n[nid].l_free);
                        Label_ore_total->Caption=IntToStr(n[nid].l_total);
                        break;
                case 3: Label_ore_free->Caption=IntToStr(n[nid].p_free);
                        Label_ore_total->Caption=IntToStr(n[nid].p_total);
                        break;
        }
        o->Clear();
        for(int i=0;i<=StrToInt(Label_ore_free->Caption);i++)
                o->AddItem(IntToStr(i),NULL);
        o->ItemIndex=0;                
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::ListBox1DblClick(TObject *Sender)
{
        Label_nume->Caption=ListBox1->Items->Strings[ListBox1->ItemIndex];
        Label_grad2->Caption=Label_grad->Caption;
        Label_incadrare2->Caption=Label_incadrare->Caption;
        makecharge(p[ListBox1->ItemIndex].id);
        makelist(p[ListBox1->ItemIndex].id);
        pid=ListBox1->ItemIndex;
}
//---------------------------------------------------------------------------
void TF_stat::makecharge(int id)     // id == id_personal
{
        Label_incarcare_post->Font->Color=clWindowText;
        if(id==-1)
        {
                Label_incarcare_post->Caption='-';
                Label_incarcare_post_max->Caption='-';
        }
        else
        {
                String val;
                q->SQL->Clear();
                q->SQL->Add("SELECT personal.plecat, incarcare_posturi.fizic, incarcare_posturi.fizic_plecat");
                q->SQL->Add("FROM personal INNER JOIN (grade INNER JOIN incarcare_posturi ON grade.id = incarcare_posturi.tip) ");
                q->SQL->Add("ON personal.grad = grade.id WHERE personal.id="+IntToStr(id));
                q->Open();
                if(q->FieldByName("plecat")->AsBoolean)
                        val=q->FieldByName("fizic_plecat")->AsString;
                else
                        val=q->FieldByName("fizic")->AsString;
                q->Close();
                Label_incarcare_post_max->Caption=val;
                q->SQL->Clear();
                q->SQL->Add("SELECT Sum(stat.media) AS m FROM stat GROUP BY stat.id_personal HAVING stat.id_personal="+IntToStr(id));
                q->Open();
                if(!q->Eof)
                        Label_incarcare_post->Caption=q->FieldByName("m")->AsString;
                float m=q->FieldByName("m")->AsFloat;
                q->Close();
                Label_incarcare_post->Caption=FloatToStr(m);
                if(m>StrToFloat(val))
                        Label_incarcare_post->Font->Color=clRed;
        }
}
//---------------------------------------------------------------------------
void TF_stat::makelist(int id)  // id == id_personal
{
        for(int i=lista->RowCount-1;i>0;i--)
                lista->Rows[i]->Clear();
        lista->RowCount=1;
        q->SQL->Clear();
        q->SQL->Add("SELECT stat.id,stat.tip,discipline.cod,nota.an,nota.seria,stat.nr_gr,stat.nr_sgr,stat.nr_ore,stat.media ");
        q->SQL->Add("FROM (stat INNER JOIN nota ON stat.id_nota = nota.id) INNER JOIN discipline ON nota.disciplina = discipline.id ");
        q->SQL->Add("WHERE stat.id_personal="+IntToStr(id));
        q->Open();
        while (!q->Eof)
        {
                lista->RowCount++;
                lista->Cells[0][lista->RowCount-1]=q->FieldByName("tip")->AsString;
                lista->Cells[1][lista->RowCount-1]=q->FieldByName("cod")->AsString;
                lista->Cells[2][lista->RowCount-1]=q->FieldByName("an")->AsString+" / "+q->FieldByName("seria")->AsString;
                lista->Cells[3][lista->RowCount-1]=q->FieldByName("nr_gr")->AsString;
                lista->Cells[4][lista->RowCount-1]=q->FieldByName("nr_sgr")->AsString;
                lista->Cells[5][lista->RowCount-1]=q->FieldByName("nr_ore")->AsString;
                lista->Cells[6][lista->RowCount-1]=q->FieldByName("media")->AsString;
                lista->Cells[7][lista->RowCount-1]=q->FieldByName("id")->AsString;
                q->Next();
        }
        q->Close();
        if(lista->RowCount==1)
                lista->RowCount=2;
        lista->FixedRows=1;
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::BitBtn1Click(TObject *Sender)
{
        //ShowMessage(IntToStr(nid));
        if(pid==-1){ ShowMessage("Selectati un cadru didactic!"); return;}
        if(nid==-1){ ShowMessage("Selectati o disciplina!"); return;}
        if(o->ItemIndex<1){ ShowMessage("Selectati nr de ore!"); return;}
        bool e=false;
        char tip[]={'C','S','L','P'};
        int ore=StrToInt(o->Items->Strings[o->ItemIndex]);
        int nr_ore=0;
        String conditie=" id_personal="+IntToStr(p[pid].id)+" and id_nota="+IntToStr(n[nid].id)+" and tip='"+tip[t->TabIndex]+"'";
        q->SQL->Clear();
        q->SQL->Add("SELECT id,nr_ore FROM stat where "+conditie);
        q->Open();
        if(!q->Eof) { e=true; nr_ore=q->FieldByName("nr_ore")->AsInteger; }
        q->Close();
        if (!e)
        {
                q->SQL->Clear();
                q->SQL->Add("INSERT INTO stat (id_personal,id_nota,nr_gr,nr_sgr,tip,nr_ore,media) ");
                q->SQL->Add("VALUES("+IntToStr(p[pid].id)+","+IntToStr(n[nid].id)+",");
                switch(t->TabIndex)
                {
                case 0: q->SQL->Add(IntToStr(n[nid].nr_gr)+","+IntToStr(n[nid].nr_sgr)+",'C',"+IntToStr(ore)+",'");
                        q->SQL->Add(FloatToStr(ore/2.0*n[nid].xc)+"')");
                        n[nid].c_free-=ore;
                        break;
                case 1: q->SQL->Add(IntToStr(ore)+",0,'S',"+IntToStr(ore)+",'");
                        q->SQL->Add(FloatToStr(ore/2.0*n[nid].xs)+"')");
                        n[nid].s_free-=ore;
                        break;
                case 2: q->SQL->Add("0,"+IntToStr(ore)+",'L',"+IntToStr(ore)+",'");
                        q->SQL->Add(FloatToStr(ore/2.0*n[nid].xl)+"')");
                        n[nid].l_free-=ore;
                        break;
                case 3: q->SQL->Add(IntToStr(ore)+",0,'P',"+IntToStr(ore)+",'");
                        q->SQL->Add(FloatToStr(ore/2.0*n[nid].xp)+"')");
                        n[nid].p_free-=ore;
                        break;
                }
                q->ExecSQL();
        }
        else
        {
                q->SQL->Clear();
                q->SQL->Add("UPDATE stat set ");
                switch(t->TabIndex)
                {
                case 0: q->SQL->Add("nr_ore=nr_ore+"+IntToStr(ore)+", media='"+FloatToStr((ore+nr_ore)/2.0*n[nid].xc));
                        n[nid].c_free-=ore;
                        break;
                case 1: q->SQL->Add("nr_gr=nr_gr+"+IntToStr(ore)+", nr_ore=nr_ore+"+IntToStr(ore)+",media='"+FloatToStr((ore+nr_ore)/2.0*n[nid].xs));
                        n[nid].s_free-=ore;
                        break;
                case 2: q->SQL->Add("nr_sgr=nr_sgr+"+IntToStr(ore)+", nr_ore=nr_ore+"+IntToStr(ore)+",media='"+FloatToStr((ore+nr_ore)/2.0*n[nid].xl));
                        n[nid].l_free-=ore;
                        break;
                case 3: q->SQL->Add("nr_gr=nr_gr+"+IntToStr(ore)+", nr_ore=nr_ore+"+IntToStr(ore)+",media='"+FloatToStr((ore+nr_ore)/2.0*n[nid].xp));
                        n[nid].p_free-=ore;
                        break;
                }
                q->SQL->Add("' where "+conditie);
                q->ExecSQL();
        }
        makecharge(p[pid].id);
        makelist(p[pid].id);
        tChange(NULL);
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::listaSelectCell(TObject *Sender, int ACol,
      int ARow, bool &CanSelect)
{
        try{
                lid=StrToInt(lista->Cells[7][ARow]);
        }catch(...){ lid=-1;}
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::BitBtn2Click(TObject *Sender)
{
        if(lid==-1) return;
        q->SQL->Clear();
        q->SQL->Add("select * from stat where id="+IntToStr(lid));
        q->Open();
        if(!q->Eof)
        {
                int ii=-1;
                for(int i=0;i<(int)n.size();i++)
                        if(n[i].id==q->FieldByName("id_nota")->AsInteger)
                        {
                                ii=i; break;
                        }
                if(q->FieldByName("tip")->AsString=="C")
                        n[ii].c_free += q->FieldByName("nr_ore")->AsInteger;
                if(q->FieldByName("tip")->AsString=="S")
                        n[ii].s_free += q->FieldByName("nr_ore")->AsInteger;
                if(q->FieldByName("tip")->AsString=="L")
                        n[ii].l_free += q->FieldByName("nr_ore")->AsInteger;
                if(q->FieldByName("tip")->AsString=="P")
                        n[ii].p_free += q->FieldByName("nr_ore")->AsInteger;
        }
        q->SQL->Clear();
        q->SQL->Add("delete from stat where id="+IntToStr(lid));
        q->ExecSQL();
        makecharge(p[pid].id);
        makelist(p[pid].id);
        tChange(NULL);
}
//---------------------------------------------------------------------------
int TF_stat::find_in_tgr(int id)
{
        for (int i=0;i<(int)tgr.size();i++)
                if(tgr[i].id==id)
                        return i;
        return -1;
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::BitBtn3Click(TObject *Sender)
{
        String s=IntToStr(tgr[tip_post->ItemIndex].id);
        String nume=InputBox("Introduceti numele pt postul vacant","","Vacant");
        q->SQL->Clear();
        q->SQL->Add("INSERT INTO personal (nume,grad,incadrare,titular,vacant) VALUES ('"+nume+"',"+s+","+s+",0,-1)");
        q->ExecSQL();
        q->SQL->Clear();
        q->SQL->Add("SELECT Max(personal.id) as m FROM personal");
        q->Open();
        personal aux;
        aux.id=q->FieldByName("m")->AsInteger;
        aux.nume=nume;
        aux.grad=tgr[tip_post->ItemIndex].grad;
        aux.incadrare=aux.grad;
        aux.titlu="";
        aux.vechime=0;
        aux.titular=0;
        aux.plecat=0;
        aux.vacant=-1;
        p.push_back(aux);
        ListBox1->AddItem(nume,NULL);
        q->Close();
}
//---------------------------------------------------------------------------
void __fastcall TF_stat::BitBtn4Click(TObject *Sender)
{
        F_situatie->ShowModal();
}
//---------------------------------------------------------------------------
