//---------------------------------------------------------------------------
#include <vcl.h>
#include <math.h>
#pragma hdrstop

#include "optimizare.h"
#include "main.h"
#include "eval.h"
//---------------------------------------------------------------------------
#pragma package(smart_init)
#pragma resource "*.dfm"
TF_optimizare *F_optimizare;
//---------------------------------------------------------------------------
__fastcall TF_optimizare::TF_optimizare(TComponent* Owner)
        : TForm(Owner)
{
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::FormShow(TObject *Sender)
{
        Randomize();
        beta=1;
        nr_iteratii=100;
        MaxF=100;
        error_restrictii=false;
        Edit1->Text="";
        q->SQL->Clear();
        q->SQL->Add("select * from config");
        q->Open();
        while(!q->Eof)
        {
                ((TLabel*)FindComponent("Label_"+q->FieldByName("key")->AsString))->Caption=q->FieldByName("value")->AsString;
                ((TEdit*)FindComponent("Edit_"+q->FieldByName("key")->AsString))->Text=q->FieldByName("value")->AsString;
                q->Next();
        }
        q->Close();
        setvalue(&n,Edit_var_explicite->Text);
        setvalue(&m,Edit_var_implicite->Text);
        setvalue(&nr_iteratii,Edit_nr_iteratii->Text);
        setvalue(&MaxF,Edit_max_f->Text);
        sg_restrictii->ColWidths[0]=20;
        sg_restrictii->ColWidths[2]=30;
        k=n+m;
        make_function();
        make_restrictii(k);
        make_var_implicite(m);
        make_complex_initial();
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::BitBtn1Click(TObject *Sender)
{
        int F0,Fk,Fk1,i=0,j,it=0;
        bool verifica,iesire=false;
        check_restrictii_explicite();   // pas 2
        if(error_restrictii)
        {
                ShowMessage("Verificati restrictiile! Asigurati-va ca G <= H !");
                return;
        }
        do{
                verifica=check_restrictii_implicite();   // pas 3
                i++;
        }while(!verifica && i<nr_iteratii);
        if(i==nr_iteratii)
        {
                ShowMessage("Nu exista solutie!"); return;
        }
        if(error_restrictii)
        {
                ShowMessage("Verificati restrictiile! Asigurati-va ca G <= H !");
                return;
        }
        F0=evalF(f);
        Fk1=F0;
        salveaza_solutia(F0);
        if(F_value<0)
                F_value=1e10;

        if(F_value>MaxF)
           do{
                Fk=Fk1;
                get_Xj();               // gasesc vf cel mai defavorabil
                get_xc();               // gasesc centroidul pt el
                int poz=iXj;            // retin vf cel mai defavorabil
                x[poz]=xc-Xj+xc;        // x reflectat
                get_Xj();
                if(poz==iXj)
                        x[poz]=(x[poz]-xc)/2+xc;    // x contractat
                check_restrictii_explicite();
                j=0;
                do{
                        verifica=check_restrictii_implicite();
                        j++;
                }while(!verifica && j<nr_iteratii);
                Fk1=evalF(f);
                it++;
                if(Fk1<F_value && Fk1>=0)
                        salveaza_solutia(Fk1);
                if(abs(Fk1-Fk)<beta || j==nr_iteratii || it==10 || F_value<MaxF || error_restrictii)
                        iesire=true;
           }while(!iesire);
        if(error_restrictii)
        {
                ShowMessage("Verificati restrictiile! Asigurati-va ca G <= H !");
                return;
        }           
        String msg;
        if(abs(Fk1-Fk)<beta)
                msg="Optimizarea s-a incheiat - criteriul de convergenta a fost indeplinit!";
        else
        if(j==nr_iteratii || it==nr_iteratii )
                msg="Optimizarea s-a incheiat - nr max de iteratii a fost atins!";
        else
        if(F_value<MaxF)
                msg="Optimizarea s-a incheiat cu succes!";
        else
                msg="Nu exista solutie optima!";
        if(F_value>F0) F_value=F0;
        afiseaza_solutia();
        ShowMessage(msg);
}
//---------------------------------------------------------------------------
void TF_optimizare::setvalue(int *a, String b)
{
        try{
                *a=b.ToInt();
        }catch(...){*a=0;}
}
//---------------------------------------------------------------------------
int TF_optimizare::eval(String expr)
{
        double result=-1;
        int err;
        // se comenteaza try la debug
/*
        try{
                result=expr.ToInt();
        }catch(...){}
        if(result!=-1)
                return result;
*/        
        for(int i=k;i>0,expr.Pos("x");i--)
                expr=StringReplace(expr,"x"+IntToStr(i),IntToStr(x[i]),TReplaceFlags() << rfReplaceAll);
        err = ExpressionEvaluator::calculateDouble(expr.c_str(), result);
        if (err != ExpressionEvaluator::eval_ok)
                return 0;
        else
                return round(result);
}
//---------------------------------------------------------------------------
int TF_optimizare::evalF(String expr, int index)
{
        double result=-1;
        int err;
        for(int i=n;i>0,expr.Pos("x");i--)
                if(i==index || index==-1)
                        expr=StringReplace(expr,"x"+IntToStr(i),IntToStr(x[i]),TReplaceFlags() << rfReplaceAll);
                else
                        expr=StringReplace(expr,"x"+IntToStr(i),"0",TReplaceFlags() << rfReplaceAll);
        err = ExpressionEvaluator::calculateDouble(expr.c_str(), result);
        if (err != ExpressionEvaluator::eval_ok)
                return 0;
        else
                return (result);
}
//---------------------------------------------------------------------------
void TF_optimizare::eval_restrictii()
{
        error_restrictii=false;
        for(int i=1;i<k;i++)
        {
                G[i]=eval(sg_restrictii->Cells[1][i]);
                H[i]=eval(sg_restrictii->Cells[3][i]);
                if(G[i]>H[i]) error_restrictii=true;
        }
}
//---------------------------------------------------------------------------
int TF_optimizare::round(double a)
{
        return floor(a+0.5);
}
//---------------------------------------------------------------------------
void TF_optimizare::make_function()
{
        q->SQL->Clear();
        q->SQL->Add("select config.value from config where config.key like 'f'");
        q->Open();
        if(!q->Eof)
                functia->Text=q->FieldByName("value")->AsString;
        f=functia->Text;
        q->Close();
        q->SQL->Clear();
        q->SQL->Add("SELECT Min(incarcare_posturi.fizic) AS MinOffizic, Min(incarcare_posturi.fizic_plecat) AS MinOffizic_plecat,");
        q->SQL->Add(" Min(incarcare_posturi.vacant) AS MinOfvacant FROM incarcare_posturi");
        q->Open();
        if(!q->Eof)
        {
                incarcare_min=q->FieldByName("MinOffizic")->AsInteger;
                if(incarcare_min>q->FieldByName("MinOffizic_plecat")->AsInteger)
                        incarcare_min=q->FieldByName("MinOffizic_plecat")->AsInteger;
                if(incarcare_min>q->FieldByName("MinOfvacant")->AsInteger)
                        incarcare_min=q->FieldByName("MinOfvacant")->AsInteger;
        }
        q->Close();
        q->SQL->Clear();
        q->SQL->Add("SELECT Max(incarcare_posturi.fizic) AS MaxOffizic1, ");
        q->SQL->Add("Max(incarcare_posturi.fizic_plecat) AS MaxOffizic_plecat,");
        q->SQL->Add(" Max(incarcare_posturi.vacant) AS MaxOfvacant FROM incarcare_posturi");
        q->Open();
        if(!q->Eof)
        {
                incarcare_max=q->FieldByName("MaxOffizic1")->AsInteger;
                if(incarcare_max<q->FieldByName("MaxOffizic_plecat")->AsInteger)
                        incarcare_max=q->FieldByName("MaxOffizic_plecat")->AsInteger;
                if(incarcare_max<q->FieldByName("MaxOfvacant")->AsInteger)
                        incarcare_max=q->FieldByName("MaxOfvacant")->AsInteger;
        }
        q->Close();
        if(f==NULL || f=="") create_function();
}
//---------------------------------------------------------------------------
void TF_optimizare::create_function()
{
        vector<post> p;
        int dif=0,mul=0;
        String s="";
        f="";
        
        s+="SELECT incarcare_posturi.tip, incarcare_posturi.fizic AS i_f, incarcare_posturi.fizic_plecat AS i_fp, ";
        s+="incarcare_posturi.vacant AS i_v, distributie_posturi.fizic AS d_f, distributie_posturi.fizic_plecat AS d_fp, ";
        s+="distributie_posturi.transformat AS d_t, distributie_posturi.vacant AS d_v ";
        s+="FROM distributie_posturi INNER JOIN incarcare_posturi ON distributie_posturi.tip = incarcare_posturi.tip";
        q->SQL->Clear();
        q->SQL->Add(s);
        q->Open();
        while (!q->Eof)
        {
                post aux;
                aux.incarcare.fizic=q->FieldByName("i_f")->AsInteger;
                aux.incarcare.fizic_plecat=q->FieldByName("i_fp")->AsInteger;
                aux.incarcare.vacant=q->FieldByName("i_v")->AsInteger;
                aux.incarcare.transformat=0;
                aux.distributie.fizic=q->FieldByName("d_f")->AsInteger;
                aux.distributie.fizic_plecat=q->FieldByName("d_fp")->AsInteger;
                aux.distributie.vacant=q->FieldByName("d_v")->AsInteger;
                aux.distributie.transformat=q->FieldByName("d_t")->AsInteger;
                p.push_back(aux);
                q->Next();
        }
        q->Close();
        for(int i=0;i<n;i++)
        {
                if(i>0) f+="+";
                f+="x"+IntToStr(i+1)+"*"+p[i].incarcare.vacant;
                dif=p[i].incarcare.fizic - p[i].incarcare.vacant;
                if(p[i].distributie.fizic && dif)
                        mul+=dif*p[i].distributie.fizic;
                dif=p[i].incarcare.fizic_plecat - p[i].incarcare.vacant;
                if(p[i].distributie.fizic_plecat && dif)
                        mul+=dif*p[i].distributie.fizic_plecat;
                if(i<n-1)
                        dif=p[i+1].incarcare.fizic - p[i].incarcare.vacant;
                else
                        dif=0;
                if(p[i].distributie.transformat && dif)
                        mul+=dif*p[i].distributie.transformat;
        }
        mul-=Label_nr_ore_calculate->Caption.ToInt()/14;
        if(mul>0) f+="+";
        f+=IntToStr(mul);
        functia->Text=f;
        incarcare_min=p[0].incarcare.fizic;
        incarcare_max=p[n-1].incarcare.vacant;
}
//---------------------------------------------------------------------------
void TF_optimizare::make_restrictii(int nr)
{
        for(int i=sg_restrictii->RowCount-1;i>0;i--)
                sg_restrictii->Rows[i]->Clear();
        sg_restrictii->RowCount=nr+1;
        for(int i=1;i<=nr;i++)
        {
                sg_restrictii->Cells[0][i]=IntToStr(i);
                q->SQL->Clear();
                q->SQL->Add("select config.value from config where config.key like 'g"+IntToStr(i)+"'");
                q->Open();
                if(!q->Eof)
                        sg_restrictii->Cells[1][i]=q->FieldByName("value")->AsString;
                q->Close();
                sg_restrictii->Cells[2][i]="x"+IntToStr(i);
                q->SQL->Clear();
                q->SQL->Add("select config.value from config where config.key like 'h"+IntToStr(i)+"'");
                q->Open();
                if(!q->Eof)
                        sg_restrictii->Cells[3][i]=q->FieldByName("value")->AsString;
                q->Close();
        }
}
//---------------------------------------------------------------------------
void TF_optimizare::make_var_implicite(int nr)
{
        for(int i=sg_var_implicite->RowCount-1;i>0;i--)
                sg_var_implicite->Rows[i]->Clear();
        sg_var_implicite->RowCount=nr+1;
        for(int i=n+1;i<=n+nr;i++)
        {
                sg_var_implicite->Cells[0][i-n]="x"+IntToStr(i);
                q->SQL->Clear();
                q->SQL->Add("select config.value from config where config.key like 'x"+IntToStr(i)+"'");
                q->Open();
                if(!q->Eof)
                {
                        sg_var_implicite->Cells[1][i-n]=q->FieldByName("value")->AsString;
                }
                q->Close();
        }
}
//---------------------------------------------------------------------------
void TF_optimizare::make_complex_initial()
{
        for(int i=sg_complex_initial->RowCount-1;i>0;i--)
                sg_complex_initial->Rows[i]->Clear();
        for(int i=sg_solutie->RowCount-1;i>0;i--)
                sg_solutie->Rows[i]->Clear();
        sg_complex_initial->RowCount=n+1;
        sg_solutie->RowCount=n+1;
        for (int i=1;i<=n;i++)
        {
                sg_complex_initial->Cells[0][i]="x"+IntToStr(i);
                sg_solutie->Cells[0][i]="x"+IntToStr(i);
        }
        set_initial();
        set_vectors();
}
//---------------------------------------------------------------------------
void TF_optimizare::set_initial()
{
        int nr=Label_nr_ore_calculate->Caption.ToInt()/14;
        int min=nr/incarcare_max;
        int max=nr/incarcare_min;
        sg_restrictii->Cells[1][k]=IntToStr(min);
        sg_restrictii->Cells[3][k]=IntToStr(max);
        x.clear();G.clear(); H.clear();
        for(int i=0;i<k;i++)
        {
                x.push_back(0); G.push_back(0); H.push_back(0);
        }
        x.push_back((max+min)/2);
        G.push_back(min);
        H.push_back(max);
}
//---------------------------------------------------------------------------
void TF_optimizare::set_vectors()
{
        int suma=0;
        for(int j=1;j<=n;j++)
        {
                double rj=random(1000+j*100)/(1000.0+j*100);
                x[j]=round((G[k]+rj*(double)(H[k]-G[k]))/(double)n);
                if(x[k]-suma < x[j] || j==n)
                        x[j]=x[k]-suma;
                suma+=x[j];
                sg_complex_initial->Cells[1][j]=x[j];
        }
        set_var_implicite();
        eval_restrictii();  //seteaza vectorii G si H
        //check_restrictii_explicite();
}
//---------------------------------------------------------------------------
void TF_optimizare::set_var_implicite()
{
        for (int i=n+1;i<=k;i++)
                x[i]=eval(sg_var_implicite->Cells[1][i-n]);
}
//---------------------------------------------------------------------------
void TF_optimizare::check_restrictii_explicite()
{

        if(error_restrictii)
        {
                eval_restrictii(); 
                if(error_restrictii) return;
        }
        bool ok=true;
        for (int i=1;i<=n;i++)
        {
                if(x[i]<G[i] || x[i]>H[i])
                {
                        if (x[i]<G[i])
                                x[i]=(H[i]+x[i])/2;
                        else
                                x[i]=(x[i]+G[i])/2;
                        //sg_complex_initial->Cells[1][i]=x[i];
                        ok=false; break;
                }
        }
        if(!ok)
        {
                set_var_implicite();            //recalculez var implicite
                eval_restrictii();              //seteaza vectorii G si H
                check_restrictii_explicite();
        }
}
//---------------------------------------------------------------------------
void TF_optimizare::get_Xj()
{
        int val=evalF(f,1);
        iXj=1;
        for (int i=2;i<=k;i++)
        {
                int aux=evalF(f,i);
                if(aux>val)
                {
                        val=aux; iXj=i;
                }
        }
        Xj=x[iXj];
}
//---------------------------------------------------------------------------
void TF_optimizare::get_xc()
{
        int val=0;
        for (int j=1;j<=n;j++)
                val+=x[j]-Xj;
        xc=val/(float)(k-2)+Xj;
}
//---------------------------------------------------------------------------
bool TF_optimizare::check_restrictii_implicite()
{
        if(error_restrictii)
        {
                eval_restrictii(); 
                if(error_restrictii) return false;
        }
        bool ok=true;
        int i,dif,id;     
        for (i=n+1;i<=k;i++)
        {
                if(x[i]<G[i] || x[i]>H[i])
                {
                        ok=false; break;
                }
        }
        if(!ok)
        {
                Xj=x[i];                //setez val pct defavorabil
                get_xc();               //setez val pct centroid
                x[i]=round((Xj-xc)/2.0+xc);
                find_var_explicite(i);
                dif=Xj-x[i];
                if(dif>0 && Xj<G[i])    // scade in loc sa creasca
                {
                        x[i]+=2*dif;
                        dif*=-1;
                }
                if(dif<0 && Xj>H[i])    // creste in loc sa scada
                {
                        x[i]-=2*dif;
                        dif*=-1;
                }

                if(dif==0)              //adica val x[i] nu s-a modficat
                {
                        if(x[i]<G[i])
                                x[i]=G[i];
                        else
                                x[i]=H[i];
                        dif=Xj-x[i];
                }
                if(dif>0)               //adica val x[i] a scazut
                        for(int j=1;j<=dif;j++)
                        {
                                do{
                                        id=random(ve.size());
                                }while(x[ve[id]]<1);
                                x[ve[id]]--;
                        }
                else if(dif<0)          //adica val x[i] a crescut
                         for(int j=1;j<=(-1)*dif;j++)
                        {
                                id=random(ve.size());
                                x[ve[id]]++;
                        }
                // trebuie sa refac tot vectorul x
                set_var_implicite();
                eval_restrictii();  //seteaza vectorii G si H
                check_restrictii_explicite();
                //check_restrictii_implicite();
        }
        return ok;
}
//---------------------------------------------------------------------------
void TF_optimizare::find_var_explicite(int id)
{
        ve.clear();
        String expr=sg_var_implicite->Cells[1][id-n];
        for(int i=k;i>0;i--)
                if (expr.Pos("x"+IntToStr(i)))
                        ve.push_back(i);
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::Edit_var_Change(TObject *Sender)
{
        int aux=0;
        try{
                aux=((TEdit*)Sender)->Text.ToInt();
        }catch(...){}
        switch(((TEdit*)Sender)->Tag)
        {
                case 1: if(aux!=n) n=aux; k=m+n;
                        break;
                case 2: if(aux!=m) m=aux; k=m+n;
                        break;
                case 3: if(aux!=nr_iteratii) nr_iteratii=aux;
                        break;
                case 4: if(aux!=MaxF) MaxF=aux;
                        break;
                case 5: if(aux!=beta) beta=aux;
                        break;
        }
}
//---------------------------------------------------------------------------
void TF_optimizare::afiseaza_solutia()
{
        for (int i=1;i<=n;i++)
                sg_solutie->Cells[1][i]=IntToStr(sol[i]);
        Edit1->Text=IntToStr(F_value);
}
//---------------------------------------------------------------------------
void TF_optimizare::salveaza_solutia(int val)
{
        sol.clear();
        for (int i=0;i<=k;i++)
                sol.push_back(x[i]);
        F_value=val;        
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::sg_restrictiiSelectCell(TObject *Sender,
      int ACol, int ARow, bool &CanSelect)
{
        int g=eval(sg_restrictii->Cells[1][ARow]);
        int h=eval(sg_restrictii->Cells[3][ARow]);
        Edit4->Text=IntToStr(g)+" <= "+sg_restrictii->Cells[2][ARow]+" <= "+IntToStr(h);
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::BitBtn3Click(TObject *Sender)
{
        if(MessageDlg("Sunteti sigur ca doriti sa salvati valorile in baza?",mtConfirmation,TMsgDlgButtons()<<mbYes<<mbNo,0)==mrYes)
        {
                q->SQL->Clear();
                q->SQL->Add("UPDATE config SET config.value='"+Edit_var_explicite->Text+"' WHERE config.key like 'var_explicite'");
                q->ExecSQL();
                q->SQL->Clear();
                q->SQL->Add("UPDATE config SET config.value='"+Edit_var_implicite->Text+"' WHERE config.key like 'var_implicite'");
                q->ExecSQL();
                q->SQL->Clear();
                q->SQL->Add("UPDATE config SET config.value='"+Edit_nr_iteratii->Text+"' WHERE config.key like 'nr_iteratii'");
                q->ExecSQL();
                q->SQL->Clear();
                q->SQL->Add("UPDATE config SET config.value='"+Edit_max_f->Text+"' WHERE config.key like 'max_f'");
                q->ExecSQL();
                q->SQL->Clear();
                q->SQL->Add("UPDATE config SET config.value='"+Edit_beta->Text+"' WHERE config.key like 'beta'");
                q->ExecSQL();
                for (int i=1;i<=k;i++)
                {
                        q->SQL->Clear();
                        q->SQL->Add("UPDATE config SET config.value='"+sg_restrictii->Cells[1][i]+"' WHERE config.key like 'g"+IntToStr(i)+"'");
                        q->ExecSQL();
                        q->SQL->Clear();
                        q->SQL->Add("UPDATE config SET config.value='"+sg_restrictii->Cells[3][i]+"' WHERE config.key like 'h"+IntToStr(i)+"'");
                        q->ExecSQL();
                }
                for(int i=n+1;i<=k;i++)
                {
                        q->SQL->Clear();
                        q->SQL->Add("UPDATE config SET config.value='"+sg_var_implicite->Cells[1][i-n]+"' WHERE config.key like 'x"+IntToStr(i)+"'");
                        q->ExecSQL();
                }
                q->SQL->Clear();
                q->SQL->Add("UPDATE config SET config.value='"+f+"' WHERE config.key like 'f'");
                q->ExecSQL();
                ShowMessage("Gata! Salvarea datelor s-a incheiat cu succes.");
        }
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::BitBtn2Click(TObject *Sender)
{
        make_function();
        make_restrictii(k);
        make_var_implicite(m);
        make_complex_initial();
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::BitBtn4Click(TObject *Sender)
{
        create_function();        
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::BitBtn5Click(TObject *Sender)
{
        if(MessageDlg("Sunteti sigur ca doriti sa salvati solutia in baza?",mtConfirmation,TMsgDlgButtons()<<mbYes<<mbNo,0)==mrYes)
        {
                for(int i=1;i<=n;i++)
                {
                        q->SQL->Clear();
                        q->SQL->Add("UPDATE config SET config.value='"+sg_solutie->Cells[1][i]+"' WHERE config.key like 'x"+IntToStr(i)+"'");
                        q->ExecSQL();
                }
        }
}
//---------------------------------------------------------------------------
void __fastcall TF_optimizare::BitBtn6Click(TObject *Sender)
{
        double result=-1;
        int err;
        String expr=f;
        for(int i=n;i>0,expr.Pos("x");i--)
                expr=StringReplace(expr,"x"+IntToStr(i),sg_complex_initial->Cells[1][i],TReplaceFlags() << rfReplaceAll);
        err = ExpressionEvaluator::calculateDouble(expr.c_str(), result);

        if (err != ExpressionEvaluator::eval_ok)
                ShowMessage("Nu se poate calcula!");
        else
                Edit1->Text=FloatToStr(result);
}
//---------------------------------------------------------------------------

