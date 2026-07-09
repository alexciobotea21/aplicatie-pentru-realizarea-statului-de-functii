//---------------------------------------------------------------------------
#ifndef personalH
#define personalH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ADODB.hpp>
#include <DB.hpp>
#include <DBGrids.hpp>
#include <Grids.hpp>
#include <DBCtrls.hpp>
#include <ExtCtrls.hpp>
#include <Mask.hpp>
#include <vector.h>
//---------------------------------------------------------------------------
struct t_grade12 {
        int id;
        String grad;
} ;
//---------------------------------------------------------------------------
class TF_personal : public TForm
{
__published:	// IDE-managed Components
        TADOTable *ADOTable1;
        TDataSource *DataSource1;
        TDBNavigator *DBNavigator1;
        TDBEdit *DBEdit1;
        TLabel *Label1;
        TDBEdit *DBEdit2;
        TLabel *Label2;
        TDBEdit *DBEdit3;
        TLabel *Label3;
        TDBEdit *DBEdit4;
        TLabel *Label4;
        TDBCheckBox *DBCheckBox1;
        TDBCheckBox *DBCheckBox2;
        TDBEdit *DBEdit5;
        TLabel *Label5;
        TDBCheckBox *DBCheckBox3;
        TComboBox *g;
        TComboBox *g2;
        void __fastcall FormShow(TObject *Sender);
        void __fastcall FormClose(TObject *Sender, TCloseAction &Action);
        void __fastcall gChange(TObject *Sender);
        void __fastcall g2Change(TObject *Sender);
        void __fastcall DBEdit2Change(TObject *Sender);
        void __fastcall DBEdit3Change(TObject *Sender);
private:	// User declarations
        vector<int> tgr;
public:		// User declarations
        __fastcall TF_personal(TComponent* Owner);
};
//---------------------------------------------------------------------------
extern PACKAGE TF_personal *F_personal;
//---------------------------------------------------------------------------
#endif
