//---------------------------------------------------------------------------
#ifndef raportH
#define raportH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ADODB.hpp>
#include <DB.hpp>
#include <ExtCtrls.hpp>
#include <QRCtrls.hpp>
#include <QuickRpt.hpp>
#include <Buttons.hpp>
#include <QRExport.hpp>
//---------------------------------------------------------------------------
class TF_raport : public TForm
{
__published:	// IDE-managed Components
        TQuickRep *Raport;
        TQRBand *PageHeaderBand1;
        TQRBand *TitleBand1;
        TQRLabel *QRLabel1;
        TADOQuery *ADOQuery1;
        TQRGroup *QRGroup1;
        TQRBand *DetailBand1;
        TQRBand *ColumnHeaderBand1;
        TQRDBText *QRDBText1;
        TQRDBText *QRDBText2;
        TQRBand *GroupFooter1;
        TQRDBText *QRDBText3;
        TQRLabel *QRLabel2;
        TQRDBText *QRDBText4;
        TQRLabel *QRLabel3;
        TQRDBText *QRDBText5;
        TQRLabel *QRLabel4;
        TQRDBText *QRDBText6;
        TQRLabel *QRLabel5;
        TQRExpr *QRExpr1;
        TQRLabel *QRLabel6;
        TQRLabel *QRLabel7;
        TQRDBText *QRDBText7;
        TQRDBText *QRDBText8;
        TQRLabel *QRLabel8;
        TQRLabel *QRLabel9;
        TQRLabel *QRLabel10;
        TQRDBText *QRDBText9;
        TQRDBText *QRDBText10;
        TQRLabel *QRLabel11;
        TQRLabel *QRLabel12;
        TQRLabel *QRLabel13;
        TQRExpr *QRExpr2;
        TQRLabel *QRLabel14;
        TQRLabel *QRLabel15;
        TQRExpr *QRExpr3;
        TQRExpr *QRExpr4;
        TQRExpr *QRExpr5;
        TQRExpr *QRExpr6;
        TQRExpr *QRExpr7;
        TQRExpr *QRExpr8;
        TQRExpr *QRExpr9;
        TQRExpr *QRExpr10;
        TQRDBText *QRDBText11;
        TQRExpr *QRExpr11;
        TQRLabel *QRLabel16;
        TQRLabel *QRLabel17;
        TQRLabel *QRLabel18;
        TQRLabel *QRLabel19;
        TQRLabel *QRLabel20;
        TQRLabel *QRLabel21;
        TQRLabel *QRLabel22;
        TQRLabel *QRLabel23;
        TQRLabel *QRLabel24;
        TQRTextFilter *QRTextFilter1;
        TQRCSVFilter *QRCSVFilter1;
        TQRHTMLFilter *QRHTMLFilter1;
        TQRLabel *QRLabel25;
        TQRLabel *QRLabel26;
        TQRLabel *QRLabel27;
        TQRLabel *QRLabel28;
        TQRBand *PageFooterBand1;
        TQRLabel *QRLabel29;
        TQRLabel *QRLabel30;
        TQRShape *QRShape1;
        TQRShape *QRShape2;
        TQRShape *QRShape3;
        TQRShape *QRShape4;
        TQRShape *QRShape5;
        TQRShape *QRShape6;
        TQRShape *QRShape7;
        TQRShape *QRShape8;
        TQRShape *QRShape9;
        TQRShape *QRShape10;
        TQRShape *QRShape11;
        TQRShape *QRShape12;
        TQRShape *QRShape13;
        TQRShape *QRShape14;
        TQRShape *QRShape15;
        TQRShape *QRShape16;
        TQRShape *QRShape17;
        TQRShape *QRShape18;
        TQRShape *QRShape19;
        TQRShape *QRShape20;
        TQRShape *QRShape21;
        TQRShape *QRShape22;
        TQRShape *QRShape23;
        TQRShape *QRShape24;
        TQRShape *QRShape25;
        TQRShape *QRShape26;
        TQRShape *QRShape27;
        TQRShape *QRShape28;
        TQRShape *QRShape29;
private:	// User declarations
public:		// User declarations
        __fastcall TF_raport(TComponent* Owner);
};
//---------------------------------------------------------------------------
extern PACKAGE TF_raport *F_raport;
//---------------------------------------------------------------------------
#endif
