import unittest
from io import BytesIO
from PIL import Image, ImageDraw
from app import app, preprocess

def image(blank=False, invert=False):
    i=Image.new("L",(200,200),255 if invert else 0)
    if not blank: ImageDraw.Draw(i).line([(75,50),(100,25),(100,173)],fill=0 if invert else 255,width=13)
    buf=BytesIO();i.save(buf,format="PNG");buf.seek(0);return buf

class TestInk(unittest.TestCase):
    def setUp(self):self.client=app.test_client()
    def test_page(self):self.assertEqual(self.client.get("/").status_code,200)
    def test_preprocessing(self):
        a,_=preprocess(image());b,_=preprocess(image(invert=True))
        self.assertEqual(a.shape,(1,28,28,1));self.assertTrue((a==b).all())
    def test_original_model(self):
        r=self.client.post("/predict",data={"image":(image(),"digit.png")})
        self.assertEqual(r.status_code,200,r.json)
        self.assertEqual(len(r.json["scores"]),10)
        self.assertAlmostEqual(sum(s["value"] for s in r.json["scores"]),1.0,places=5)
    def test_blank(self):
        r=self.client.post("/predict",data={"image":(image(blank=True),"blank.png")})
        self.assertEqual(r.status_code,400)
