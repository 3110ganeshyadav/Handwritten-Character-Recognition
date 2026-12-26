# InkVision AI
Handwritten digit recognition · Ganesh Yadav · CodeAlpha Machine Learning


## Demo preview

![InkVision AI recognizing a drawn digit seven](docs/demo.jpg)

Download or clone this repository and open `START_HERE.html` locally to try the offline demo. The screenshot shows sample data, not a live production service.

## Quick start

1. On Windows, right-click the ZIP and select **Extract All**.
2. Open **START_HERE.html** in Edge or Chrome. The app includes the trained model and works offline without installing Python.
3. Draw a single digit from 0 to 9, then click Recognize digit. You can also try the example buttons or upload a PNG, JPEG or WebP image.

**Telugu quick start**  
ZIP extract chesi START_HERE.html open cheyyi. 0 nunchi 9 varaku oka digit draw chesi Recognize digit click cheyyi. Example kosam 2, 5, 7 buttons try cheyyi.

The classifier recognizes one digit at a time. Letters, words and multi-digit numbers are outside the model’s training.

## Files

- **START_HERE.html** includes the interface and prediction code in one file. Inputs are processed in the browser. The optional GitHub link needs internet.
- **python_app/** contains the original GitHub project, including the saved model, training notebook, Flask app, templates, dependency list and tests. Read its README for model limitations.
- **browser_source/** contains the editable browser modules, styling, assets and font license. The browser edition uses the original model parameters. Browser preprocessing may produce slightly different scores from Python.
- **build_offline.py** rebuilds START_HERE.html from browser_source with standard Python 3. Run it only after editing the browser files.

The notebook uses MNIST. The complete training dataset is separate and may download when you rerun the notebook.

## Optional Python app on Windows

Use Python 3.11 or 3.12. Open Command Prompt in the extracted project folder. The first installation needs internet.

```bat
cd python_app
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements-app.txt
.venv\Scripts\python.exe app.py
```

Visit http://127.0.0.1:8002 in a browser. Press Ctrl+C in Command Prompt to stop the server.

To run the app tests from python_app, use `.venv\Scripts\python.exe -m unittest discover -s tests -v`.

[GitHub source at the packaged revision](https://github.com/3110ganeshyadav/Handwritten-Character-Recognition/tree/6f3e5a3264d514d817e67e161635cd4f9ae5e9af)
