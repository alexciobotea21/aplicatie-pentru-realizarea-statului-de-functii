//---------------------------------------------------------------------------
#ifndef mainH
#define mainH
//---------------------------------------------------------------------------
#include <Classes.hpp>
#include <Controls.hpp>
#include <StdCtrls.hpp>
#include <Forms.hpp>
#include <ADODB.hpp>
#include <DB.hpp>
#include <Menus.hpp>
#include <ComCtrls.hpp>
#include <Dialogs.hpp>
//---------------------------------------------------------------------------
class TF_main : public TForm
{
__published:	// IDE-managed Components
        TMainMenu *MainMenu1;
        TADOConnection *ADOConnection1;
        TMenuItem *Personal1;
        TStatusBar *StatusBar1;
        TMenuItem *Grade1;
        TMenuItem *Setari1;
        TMenuItem *Nota1;
        TMenuItem *Discipline1;
        TMenuItem *Optimizare1;
        TMenuItem *Stat1;
        TOpenDialog *find_way;
        TMenuItem *Raport1;
        TMenuItem *Ajutor1;
        void __fastcall Personal1Click(TObject *Sender);
        void __fastcall Grade1Click(TObject *Sender);
        void __fastcall Setari1Click(TObject *Sender);
        void __fastcall Nota1Click(TObject *Sender);
        void __fastcall Discipline1Click(TObject *Sender);
        void __fastcall Optimizare1Click(TObject *Sender);
        void __fastcall Stat1Click(TObject *Sender);
        void __fastcall FormCreate(TObject *Sender);
        void __fastcall Situatie1Click(TObject *Sender);
        void __fastcall Raport1Click(TObject *Sender);
        void __fastcall Ajutor1Click(TObject *Sender);
        void __fastcall FormShow(TObject *Sender);
private:	// User declarations
        void connect();
public:		// User declarations
        String DB_Path,AppPath;
        __fastcall TF_main(TComponent* Owner);
};
//---------------------------------------------------------------------------
extern PACKAGE TF_main *F_main;
//---------------------------------------------------------------------------
#endif
