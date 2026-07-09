using System.Diagnostics;
using System.Net;
using System.Net.Http;
using System.Net.Sockets;
using Microsoft.Web.WebView2.WinForms;

namespace StatFunctii.Desktop;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new StatFunctiiForm());
    }
}

internal sealed class StatFunctiiForm : Form
{
    private readonly Label statusLabel = new();
    private readonly WebView2 webView = new();
    private readonly string logFile = Path.Combine(AppContext.BaseDirectory, "statfunctii-desktop.log");
    private Process? backendProcess;

    public StatFunctiiForm()
    {
        Log("Wrapper starting. BaseDir=" + AppContext.BaseDirectory);
        Text = "Stat de functii";
        Width = 1280;
        Height = 820;
        MinimumSize = new Size(1024, 680);
        StartPosition = FormStartPosition.CenterScreen;

        statusLabel.Dock = DockStyle.Fill;
        statusLabel.TextAlign = ContentAlignment.MiddleCenter;
        statusLabel.Font = new Font("Segoe UI", 14, FontStyle.Regular);
        statusLabel.Text = "Pornesc aplicatia...";

        webView.Dock = DockStyle.Fill;
        webView.Visible = false;

        Controls.Add(webView);
        Controls.Add(statusLabel);

        Load += async (_, _) => await StartApplicationAsync();
        FormClosing += (_, _) => StopBackend();
    }

    private async Task StartApplicationAsync()
    {
        try
        {
            Log("StartApplicationAsync");
            int port = FindFreePort();
            Log("Selected port " + port);
            StartBackend(port);
            await WaitForBackendAsync(port);
            await ShowUiAsync(port);
        }
        catch (Exception ex)
        {
            Log("Startup failed: " + ex);
            statusLabel.Text = "Aplicatia nu a putut porni.\n\n" + ex.Message;
            statusLabel.ForeColor = Color.Firebrick;
        }
    }

    private void StartBackend(int port)
    {
        string baseDir = AppContext.BaseDirectory;
        string serverDir = Path.Combine(baseDir, "server");
        string javaExe = Path.Combine(serverDir, "runtime", "bin", "java.exe");
        string serverLauncher = Path.Combine(serverDir, "StatFunctiiServer.exe");
        string appDir = Path.Combine(serverDir, "app");
        Log("ServerDir=" + serverDir);
        Log("JavaExe=" + javaExe);
        Log("ServerLauncher=" + serverLauncher);
        Log("AppDir=" + appDir);

        string fileName;
        string args;

        if (File.Exists(javaExe))
        {
            string? jar = Directory.Exists(appDir)
                ? Directory.GetFiles(appDir, "stat-backend-*.jar").FirstOrDefault()
                : null;

            if (jar == null)
            {
                throw new FileNotFoundException("Nu gasesc backend-ul aplicatiei in folderul server\\app.");
            }
            Log("Jar=" + jar);

            fileName = javaExe;
            args = string.Join(" ", new[]
            {
                "-Dfile.encoding=UTF-8",
                "-Dspring.profiles.active=standalone",
                "-Dapp.standalone.open-browser=false",
                "-jar",
                Quote(jar),
                "--server.address=127.0.0.1",
                "--server.port=" + port
            });
        }
        else if (File.Exists(serverLauncher))
        {
            fileName = serverLauncher;
            args = "--server.address=127.0.0.1 --server.port=" + port + " --app.standalone.open-browser=false";
        }
        else
        {
            throw new FileNotFoundException("Nu gasesc launcher-ul backend-ului impachetat.", serverLauncher);
        }

        backendProcess = new Process
        {
            StartInfo = new ProcessStartInfo
            {
                FileName = fileName,
                Arguments = args,
                WorkingDirectory = serverDir,
                UseShellExecute = false,
                CreateNoWindow = true,
                WindowStyle = ProcessWindowStyle.Hidden,
                RedirectStandardOutput = true,
                RedirectStandardError = true
            },
            EnableRaisingEvents = true
        };

        backendProcess.OutputDataReceived += (_, e) => Debug.WriteLine(e.Data);
        backendProcess.ErrorDataReceived += (_, e) => Debug.WriteLine(e.Data);

        if (!backendProcess.Start())
        {
            throw new InvalidOperationException("Nu am putut porni backend-ul aplicatiei.");
        }
        Log("Backend process started. PID=" + backendProcess.Id);

        backendProcess.BeginOutputReadLine();
        backendProcess.BeginErrorReadLine();
    }

    private static async Task WaitForBackendAsync(int port)
    {
        using HttpClient client = new() { Timeout = TimeSpan.FromSeconds(2) };
        Uri healthUri = new($"http://127.0.0.1:{port}/actuator/health");

        for (int attempt = 0; attempt < 90; attempt++)
        {
            try
            {
                using HttpResponseMessage response = await client.GetAsync(healthUri);
                if (response.IsSuccessStatusCode)
                {
                    Debug.WriteLine("Backend health OK.");
                    return;
                }
            }
            catch
            {
                // Backend-ul inca porneste.
            }

            await Task.Delay(500);
        }

        throw new TimeoutException("Backend-ul nu a raspuns in timp util.");
    }

    private async Task ShowUiAsync(int port)
    {
        try
        {
            await webView.EnsureCoreWebView2Async();
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException(
                "Nu pot initializa WebView2. Verifica daca Microsoft Edge WebView2 Runtime este instalat.",
                ex);
        }

        webView.Source = new Uri($"http://127.0.0.1:{port}");
        Log("WebView navigates to http://127.0.0.1:" + port);
        webView.Visible = true;
        statusLabel.Visible = false;
    }

    private static int FindFreePort()
    {
        TcpListener listener = new(IPAddress.Loopback, 0);
        listener.Start();
        int port = ((IPEndPoint)listener.LocalEndpoint).Port;
        listener.Stop();
        return port;
    }

    private static string Quote(string value)
    {
        return "\"" + value.Replace("\"", "\\\"") + "\"";
    }

    private void StopBackend()
    {
        try
        {
            if (backendProcess is { HasExited: false })
            {
                backendProcess.Kill(entireProcessTree: true);
                backendProcess.WaitForExit(3000);
            }
        }
        catch
        {
            // Inchiderea aplicatiei nu trebuie blocata de procesul backend.
        }
        finally
        {
            backendProcess?.Dispose();
            backendProcess = null;
        }
    }

    private void Log(string message)
    {
        try
        {
            File.AppendAllText(logFile, DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss.fff") + " " + message + Environment.NewLine);
        }
        catch
        {
            // Logging-ul nu trebuie sa blocheze aplicatia.
        }
    }
}
