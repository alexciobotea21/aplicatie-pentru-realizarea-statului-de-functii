//---------------------------------------------------------------------------
#include <vcl.h>
#pragma hdrstop
//---------------------------------------------------------------------------
USEFORM("main.cpp", F_main);
USEFORM("personal.cpp", F_personal);
USEFORM("grade.cpp", F_grade);
USEFORM("setari.cpp", F_setari);
USEFORM("nota.cpp", F_nota);
USEFORM("discipline.cpp", F_discipline);
USEFORM("optimizare.cpp", F_optimizare);
USEFORM("stat.cpp", F_stat);
USEFORM("situatie.cpp", F_situatie);
USEFORM("raport.cpp", F_raport);
USEFORM("about.cpp", F_about);
//---------------------------------------------------------------------------
extern bool mainerr;
//---------------------------------------------------------------------------
WINAPI WinMain(HINSTANCE, HINSTANCE, LPSTR, int)
{
        try
        {
                 mainerr=false;
                 Application->Initialize();
                 Application->Title = "Stat de functiuni";
                 Application->CreateForm(__classid(TF_main), &F_main);
                 Application->CreateForm(__classid(TF_personal), &F_personal);
                 Application->CreateForm(__classid(TF_grade), &F_grade);
                 Application->CreateForm(__classid(TF_setari), &F_setari);
                 Application->CreateForm(__classid(TF_nota), &F_nota);
                 Application->CreateForm(__classid(TF_discipline), &F_discipline);
                 Application->CreateForm(__classid(TF_optimizare), &F_optimizare);
                 Application->CreateForm(__classid(TF_stat), &F_stat);
                 Application->CreateForm(__classid(TF_situatie), &F_situatie);
                 Application->CreateForm(__classid(TF_raport), &F_raport);
                 Application->CreateForm(__classid(TF_about), &F_about);
                 if(mainerr){
                        Application->Terminate();
                        Application->Run();
                        return 0;
                 }

                 Application->Run();
        }
        catch (Exception &exception)
        {
                Screen->Cursor=crDefault;
                Application->ProcessMessages();
                Application->ShowException(&exception);
        }
        catch (...)
        {
                 try
                 {
                         throw Exception("");
                 }
                 catch (Exception &exception)
                 {
                         Application->ShowException(&exception);
                 }
        }
        return 0;
}
//---------------------------------------------------------------------------
