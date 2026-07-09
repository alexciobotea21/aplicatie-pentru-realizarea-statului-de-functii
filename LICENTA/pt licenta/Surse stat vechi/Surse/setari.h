//---------------------------------------------------------------------------
#ifndef setariH
#define setariH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ADODB.hpp>
#include <DB.hpp>
#include <DBGrids.hpp>
#include <Grids.hpp>
#include <Buttons.hpp>
#include <ExtCtrls.hpp>
//---------------------------------------------------------------------------
class TF_setari : public TForm
{
__published:	// IDE-managed Components
        TADOTable *ADOTable1;
        TDataSource *DataSource1;
        TDBGrid *DBGrid1;
        TLabel *Label1;
        TADOTable *ADOTable2;
        TDataSource *DataSource2;
        TDBGrid *DBGrid2;
        TLabel *Label2;
        TBitBtn *BitBtn1;
        TBevel *Bevel1;
        TBitBtn *BitBtn2;
        void __fastcall FormShow(TObject *Sender);
        void __fastcall FormClose(TObject *Sender, TCloseAction &Action);
        void __fastcall BitBtn2Click(TObject *Sender);
        void __fastcall BitBtn1Click(TObject *Sender);
private:	// User declarations
        void actualizeaza();
public:		// User declarations
        __fastcall TF_setari(TComponent* Owner);
};
//---------------------------------------------------------------------------
extern PACKAGE TF_setari *F_setari;
//---------------------------------------------------------------------------
#endif
