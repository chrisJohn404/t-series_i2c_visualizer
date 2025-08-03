'''
A program to download all of the images required
to make the T-Series I2C App-Note


'''
images = [
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_YQJxNUBRsrkvSmhPB/0.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_CMgfNvZhiR1oguJH5/0b.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_Q5RASz6d6r55KRluy/0-1.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_kE5pujGv0jZ1IFNwu/1.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_tqNZaOTNItLXgJxgD/1b.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_mGk5sHoN1qm7cs96u/1-0.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_CPeR8p4YDD1Ji8ctL/b.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_12yj66JUe9bVxkPLX/b-b.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_9agHPX2VNtXLRJX4v/b-h.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_l5fW9DNgDGGxSewLz/b-l.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_wJuuWbQqlZ4wjJwaG/b-m.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_GGldchCx3W1chPStN/h.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_ShPn8gebczVFvjkVq/h-l.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_LQPFFxMhdmt5EDddh/h-b.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_YfdZaWvDKSCtJlPFO/i2cstart.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_oihYMLTWnn8s8dR5I/i2cstop.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_ooDjujU9lyT0kKSyT/i2cack.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_dE9ihMsOQwTNhNazM/i2cnack.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_sddjJnnCVDlj5Jwww/i2cwrite.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_szDmT2t48dbX3dThx/i2cread.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_PkrTWapqT56M0B6pE/i2cclkstretch.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_Y7GRg5J8w9A6hB3yU/i2cresete.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_34D4DeFRLlY0D7OQp/i2cresett.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_FPwOIUrfLwa6DFeeb/l.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_qzQV6PHIiEarI3yMb/l-h.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_ex7Pb6cuopF3yW24n/l-b.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_fGwUiLJrFxDeKu6um/m.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_OM1dJooUxcmf5rXjy/m-b.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_tF1JyNrbL5wsTQsXp/shortb.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_sWkBwubANj4T8234L/shorth.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_0b5B9vCyX4rDJnJRB/shortl.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_YXdi9JvoswCzd73wd/shortm.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_gC4F0c67HNwUa4tFv/startb.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_bEm35qgTxACxFSef6/starth.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_ueddZI6tnZcgUDgmB/startl.png",
    "https://cdn.docsie.io/workspace_u4AEu22YJT50zKF8J/doc_y40BsFy3xfhoq6DFQ/file_nNAmwCgo1WXUGB8k2/startm.png"
]

import requests

def download_image(url, save_path):
    """
    Downloads an image from a given URL and saves it to a specified path.

    Args:
        url (str): The URL of the image to download.
        save_path (str): The local path where the image will be saved.
    """
    try:
        response = requests.get(url, stream=True)  # Use stream=True for efficiency
        response.raise_for_status()  # Raise an exception for bad status codes

        with open(save_path, 'wb') as file:
            for chunk in response.iter_content(chunk_size=8192):  # Download in chunks
                file.write(chunk)
        print(f"Image downloaded successfully to: {save_path}")

    except requests.exceptions.RequestException as e:
        print(f"Error downloading image: {e}")

# Example usage:
image_url = "https://example.com/image.jpg"  # Replace with the actual image URL
save_location = "downloaded_image.jpg"      # Replace with desired file name and path

from urllib.parse import urlparse
import os

url = "http://example.com/path/to/my_document.pdf?param=value#anchor"

# Parse the URL
parsed_url = urlparse(url)

# Get the path component
path = parsed_url.path

# Extract the filename from the path
filename = os.path.basename(path)

current_directory = os.getcwd()
images_dir = os.path.join(current_directory, 'images')

for image in images:
    # download_image(image_url, save_location)
    parsed_url = urlparse(image)
    path = parsed_url.path
    filename = os.path.basename(path)

    download_image(image,os.path.join(images_dir,filename))