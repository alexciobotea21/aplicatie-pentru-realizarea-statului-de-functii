//---------------------------------------------------------------------------
#ifndef optimizareH
#define optimizareH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ADODB.hpp>
#include <DB.hpp>
#include <Buttons.hpp>
#include <ExtCtrls.hpp>
#include <vector.h>
#include <Grids.hpp>
//---------------------------------------------------------------------------
struct tip_post{
        int fizic,fizic_plecat,vacant,transformat;
};

struct post{
        tip_post incarcare,distributie;
};
//---------------------------------------------------------------------------
class TF_optimizare : public TForm
{
__published:	// IDE-managed Components
        TADOQuery *q;
        TLabel *Label1;
        TLabel *Label_nr_ore_calculate;
        TLabel *Label_optimizat;
        TLabel *Label2;
        TBitBtn *BitBtn1;
        TLabel *Label3;
        TEdit *Edit_var_implicite;
        TLabel *Label4;
        TEdit *Edit_var_explicite;
        TPanel *Panel1;
        TStringGrid *sg_restrictii;
        TLabel *Label5;
        TLabel *Label6;
        TLabel *Label7;
        TLabel *Label8;
        TLabel *Label9;
        TLabel *Label10;
        TMemo *functia;
        TPanel *Panel2;
        TLabel *Label16;
        TStringGrid *sg_complex_initial;
        TPanel *Panel3;
        TLabel *Label11;
        TStringGrid *sg_solutie;
        TPanel *Panel4;
        TLabel *Label12;
        TStringGrid *sg_var_implicite;
        TLabel *Label13;
        TBevel *Bevel1;
        TLabel *Label14;
        TEdit *Edit1;
        TLabel *Label15;
        TEdit *Edit_nr_iteratii;
        TEdit *Edit_max_f;
        TLabel *Label17;
        TEdit *Edit4;
        TEdit *Edit_beta;
        TBitBtn *BitBtn3;
        TLabel *Label18;
        TBitBtn *BitBtn2;
        TBitBtn *BitBtn4;
        TBitBtn *BitBtn5;
        TBitBtn *BitBtn6;
        void __fastcall FormShow(TObject *Sender);
        void __fastcall BitBtn1Click(TObject *Sender);
        void __fastcall Edit_var_Change(TObject *Sender);
        void __fastcall sg_restrictiiSelectCell(TObject *Sender, int ACol,
          int ARow, bool &CanSelect);
        void __fastcall BitBtn3Click(TObject *Sender);
        void __fastcall BitBtn2Click(TObject *Sender);
        void __fastcall BitBtn4Click(TObject *Sender);
        void __fastcall BitBtn5Click(TObject *Sender);
        void __fastcall BitBtn6Click(TObject *Sender);
private:	// User declarations
        int n,m,k,Xj,iXj,beta,nr_iteratii,F_value,MaxF;
        vector<int> x,G,H,ve,sol;
        String f;
        float xc;
        bool error_restrictii;
        int incarcare_min, incarcare_max;
        void make_function();
        void create_function();
        void make_restrictii(int nr);
        void make_var_implicite(int nr);
        void make_complex_initial();
        void set_initial();
        void set_vectors();
        void set_var_implicite();
        void eval_restrictii();
        bool check_restrictii_implicite();
        void get_Xj();
        void get_xc();
        void check_restrictii_explicite();
        void find_var_explicite(int id);
        void afiseaza_solutia();
        void salveaza_solutia(int val);
public:		// User declarations
        void setvalue(int *a, String b);
        int round(double a);
        int eval(String expr);
        int evalF(String expr,int index=-1);
        __fastcall TF_optimizare(TComponent* Owner);
};
//---------------------------------------------------------------------------
extern PACKAGE TF_optimizare *F_optimizare;
//---------------------------------------------------------------------------
#endif
