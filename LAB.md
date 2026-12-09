# DevSecOps Session 02 Lab: Feedback Board

A tiny Express web app with deliberate problems. You will run it, put it in a pipeline,
scan it, break the build, then fix it. Everything runs in WSL.

What is wrong on purpose:
- Old npm packages (express, lodash, minimist) with known vulnerabilities
- A hard-coded password in `server.js`
- A cross-site scripting bug in the `/greet` route
- Risky Terraform in `infra/main.tf` (scan only, never apply)

## Step 0: Get the repo ready (2 min)

```bash
cd ~/projects/<your-repo>
git switch main && git pull
npm install
npm test
npm start            # leave it running, open http://localhost:3000
```
Try it: type a message on the page, then open `http://localhost:3000/greet?name=Sam`.

## Step 1: See the problems (3 min)

```bash
npm audit                          # the vulnerable packages
curl "http://localhost:3000/greet?name=<script>alert(1)</script>"   # the script comes back unchanged
```

## Step 2: Build the pipeline (5 min)

```bash
git switch -c feature/add-ci
mkdir -p .github/workflows
cp lab-extras/01-ci.yml .github/workflows/ci.yml
git add . && git commit -m "Add CI"
git push -u origin feature/add-ci
```
Open a pull request on GitHub and watch the Actions check turn green.
(Or ask your coding agent: "write a GitHub Actions workflow that runs npm ci and npm test".)

## Step 3: Add a security gate and watch it fail (5 min)

```bash
cp lab-extras/02-ci-security-gate.yml .github/workflows/ci.yml
git add . && git commit -m "Add dependency security gate"
git push
```
The `dependency-scan` job fails on the high and critical findings. That is the gate doing its job.

## Step 4: Scan the code (10 min)

SonarQube (local):
```bash
docker run -d --name sonarqube -e SONAR_ES_BOOTSTRAP_CHECKS_DISABLE=true -p 9000:9000 sonarqube:community
# open http://localhost:9000, log in admin/admin, create a local project "devsecops-lab", make a token
docker run --rm --network=host \
  -e SONAR_HOST_URL=http://localhost:9000 \
  -e SONAR_TOKEN=<your-token> \
  -v "$PWD:/usr/src" sonarsource/sonar-scanner-cli
```
Snyk:
```bash
npm install -g snyk
snyk auth
snyk test
snyk code test
```
Expect to see: vulnerable packages, the hard-coded password, and the XSS in `/greet`.

## Step 5: Fix it (10 min)

Packages:
```bash
npm audit fix
npm audit
npm test
```
Code: ask your coding agent: "Fix the XSS in the /greet route and remove the hard-coded password in server.js."
The answer to compare with is in `lab-extras/fix-xss.patch.md`. Then:
```bash
npm test
git add package.json package-lock.json server.js
git commit -m "Fix vulnerable packages and code"
git push
```
The pull request checks turn green.

## Step 6: Keep it fixed (3 min)

```bash
cp lab-extras/dependabot.yml .github/dependabot.yml
git add .github/dependabot.yml && git commit -m "Add Dependabot" && git push
```
On GitHub: Settings, Code security, turn on Dependabot alerts and security updates.

## Stretch A: Scan the infrastructure files

```bash
pip install checkov
checkov -d infra/
snyk iac test infra/
```
Finds the public bucket and the SSH port open to the world.

## Stretch B: Run it on Kubernetes locally

```bash
kind create cluster
kubectl apply -f k8s/deployment.yaml
kubectl get pods
kubectl scale deployment web --replicas=4
kind delete cluster
```
Look at `securityContext` in `k8s/deployment.yaml`: non-root, no privilege escalation,
read-only filesystem, no extra Linux capabilities, and resource limits.

## Optional pipeline scanners

`lab-extras/03-snyk-step.yml` and `lab-extras/04-sonar-step.yml` are jobs you can paste into
the workflow. They need repo secrets (`SNYK_TOKEN`, `SONAR_TOKEN`, `SONAR_HOST_URL`). GitHub
runners cannot reach SonarQube on your laptop, so use SonarQube Cloud or a public server.

## Reset to run the lab again

```bash
git switch main && git branch -D feature/add-ci
```
