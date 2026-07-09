//---------------------------------------------------------------------------
#ifndef statH
#define statH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ExtCtrls.hpp>
#include "vector.h"
#include <ComCtrls.hpp>
#include <Buttons.hpp>
#include <Grids.hpp>
//---------------------------------------------------------------------------
struct personal {
        int id;
        int vechime;
        String nume,titlu;
        String grad,incadrare;
        bool titular,plecat,vacant;
};

struct nota {
        int id,nr_studenti,nr_gr,nr_sgr,c,s,l,p,xc,xs,xl,xp;
        int c_free,c_total,s_free,s_total,l_free,l_total,p_free,p_total;
        String cod,an,seria;
};

struct t_grade {
        int id;
        String grad;
} ;

class TF_stat : public TForm
{
__published:	// IDE-managed Components
        TSplitter *Splitter1;
        TGroupBox *GroupBox2;
        TSplitter *Splitter2;
        TGroupBox *GroupBox1;
        TListBox *ListBox1;
        TGroupBox *GroupBox3;
        TLabel *Label1;
        TLabel *Label2;
        TLabel *Label3;
        TLabel *Label4;
        TLabel *Label_grad;
        TLabel *Label_incadrare;
        TLabel *Label_titular;
        TLabel *Label_plecat;
        TComboBox *d;
        TTabControl *t;
        TGroupBox *GroupBox4;
        TLabel *Label5;
        TLabel *Label6;
        TLabel *Label7;
        TLabel *Label8;
        TLabel *Label_nr_studenti;
        TLabel *Label_nr_gr;
        TLabel *Label_nr_sgr;
        TLabel *Label_c;
        TLabel *Label13;
        TLabel *Label_s;
        TLabel *Label15;
        TLabel *Label_l;
        TLabel *Label17;
        TLabel *Label_p;
        TLabel *Label19;
        TLabel *Label_an_serie;
        TLabel *Label9;
        TLabel *Label10;
        TLabel *Label_ore_free;
        TLabel *Label_ore_total;
        TLabel *Label11;
        TComboBox *o;
        TBitBtn *BitBtn1;
        TGroupBox *GroupBox5;
        TLabel *Label_nume;
        TLabel *Label12;
        TLabel *Label14;
        TLabel *Label16;
        TStringGrid *lista;
        TLabel *Label_grad2;
        TLabel *Label_incadrare2;
        TLabel *Label_incarcare_post;
        TLabel *Label18;
        TLabel *Label_incarcare_post_max;
        TBitBtn *BitBtn2;
        TLabel *Label20;
        TLabel *Label_vacant;
        TLabel *Label_t_n;
        TLabel *Label21;
        TLabel *Label_vechime;
        TGroupBox *GroupBox6;
        TComboBox *tip_post;
        TBitBtn *BitBtn3;
        TBitBtn *BitBtn4;
        void __fastcall FormShow(TObject *Sender);
        void __fastcall ListBox1Click(TObject *Sender);
        void __fastcall dChange(TObject *Sender);
        void __fastcall tChange(TObject *Sender);
        void __fastcall ListBox1DblClick(TObject *Sender);
        void __fastcall BitBtn1Click(TObject *Sender);
        void __fastcall listaSelectCell(TObject *Sender, int ACol,
          int ARow, bool &CanSelect);
        void __fastcall BitBtn2Click(TObject *Sender);
        void __fastcall BitBtn3Click(TObject *Sender);
        void __fastcall BitBtn4Click(TObject *Sender);
private:	// User declarations
        vector<personal> p;
        vector<nota> n;
        vector<t_grade> tgr;
        void detalii(int id);
        void detalii2(int id);
        void makelist(int id);
        void makecharge(int id);
        int find_in_tgr(int id);
public:		// User declarations
        __fastcall TF_stat(TComponent* Owner);
};
//---------------------------------------------------------------------------
extern PACKAGE TF_stat *F_stat;
//---------------------------------------------------------------------------
#endif
