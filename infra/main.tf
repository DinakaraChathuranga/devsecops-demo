# Scan-only example for Checkov / Trivy / Snyk IaC. Do NOT apply this.
# It has deliberate problems for the scanners to find.
resource "aws_s3_bucket" "uploads" {
  bucket = "devsecops-lab-uploads"
}

resource "aws_s3_bucket_acl" "uploads" {
  bucket = aws_s3_bucket.uploads.id
  acl    = "public-read"
}

resource "aws_security_group" "web" {
  name = "web"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
