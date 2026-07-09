//---------------------------------------------------------------------------
#ifndef notaH
#define notaH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ADODB.hpp>
#include <DB.hpp>
#include <DBCtrls.hpp>
#include <ExtCtrls.hpp>
#include <Mask.hpp>
#include "vector.h"
#include <Buttons.hpp>
//---------------------------------------------------------------------------
class TF_nota : public TForm
{
__published:	// IDE-managed Components
        TADOTable *ADOTable1;
        TDataSource *DataSource1;
        TDBNavigator *DBNavigator1;
        TDBEdit *DBEdit1;
        TLabel *Label1;
        TLabel *Label2;
        TDBEdit *DBEdit3;
        TLabel *Label3;
        TDBEdit *DBEdit4;
        TLabel *Label4;
        TDBEdit *DBEdit5;
        TLabel *Label5;
        TDBEdit *DBEdit6;
        TLabel *Label6;
        TLabel *Label7;
        TDBEdit *DBEdit8;
        TLabel *Label8;
        TDBEdit *DBEdit9;
        TLabel *Label9;
        TDBEdit *DBEdit10;
        TLabel *Label10;
        TDBEdit *DBEdit11;
        TLabel *Label11;
        TDBEdit *DBEdit12;
        TLabel *Label12;
        TDBEdit *DBEdit13;
        TLabel *Label13;
        TComboBox *d;
        TLabel *Label14;
        TDBEdit *DBEdit14;
        TLabel *Label15;
        TLabel *Label16;
        TLabel *Label17;
        TLabel *Label18;
        TDBEdit *DBEdit15;
        TDBEdit *DBEdit16;
        TDBEdit *DBEdit17;
        TDBEdit *DBEdit18;
        TDBComboBox *DBComboBox1;
        TDBComboBox *DBComboBox2;
        TBitBtn *BitBtn1;
        TBitBtn *Button1;
        void __fastcall FormShow(TObject *Sender);
        void __fastcall dChange(TObject *Sender);
        void __fastcall DBEdit1Change(TObject *Sender);
        void __fastcall FormClose(TObject *Sender, TCloseAction &Action);
        void __fastcall ADOTable1AfterPost(TDataSet *DataSet);
        void __fastcall BitBtn1Click(TObject *Sender);
        void __fastcall Button1Click(TObject *Sender);
        void __fastcall DBNavigator1Click(TObject *Sender,
          TNavigateBtn Button);
private:	// User declarations
public:		// User declarations
        __fastcall TF_nota(TComponent* Owner);
        vector <int> di;
};
//---------------------------------------------------------------------------
extern PACKAGE TF_nota *F_nota;
//---------------------------------------------------------------------------
#endif
