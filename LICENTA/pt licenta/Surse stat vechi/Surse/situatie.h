//---------------------------------------------------------------------------
#ifndef situatieH
#define situatieH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ADODB.hpp>
#include <DB.hpp>
#include <vector.h>
#include <Grids.hpp>
//---------------------------------------------------------------------------
class TF_situatie : public TForm
{
__published:	// IDE-managed Components
        TADOQuery *q;
        TStringGrid *lista;
        void __fastcall FormShow(TObject *Sender);
private:	// User declarations
        int n;
        vector<int> sol;
        void get_sol();
public:		// User declarations
        __fastcall TF_situatie(TComponent* Owner);
};
//---------------------------------------------------------------------------
extern PACKAGE TF_situatie *F_situatie;
//---------------------------------------------------------------------------
#endif
