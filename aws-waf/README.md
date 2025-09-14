# AWS WAF Bot Control for Ink Insight Blog

This directory contains the AWS WAF Bot Control implementation designed to protect your CloudFront-hosted blog from automated bot attacks, reduce costs, and improve security.

## 🛡️ Features

### AWS Managed Bot Control
- **AWS Managed Rules**: Leverages AWS's machine learning-based bot detection
- **Automatic Updates**: Rules are automatically updated by AWS
- **Comprehensive Coverage**: Detects and blocks various types of bots

### Custom Security Rules
1. **Rate Limiting**
   - 100 requests per minute per IP
   - 1000 requests per hour per IP
   - Configurable limits

2. **User Agent Filtering**
   - Blocks suspicious user agents (bot, crawler, spider)
   - Allows legitimate search engine bots (Google, Bing, etc.)
   - Blocks requests with no user agent

3. **Attack Pattern Detection**
   - Path traversal attacks (`../`)
   - XSS attempts (`<script>`)
   - SQL injection patterns (`union select`)

4. **IP Reputation**
   - Blocks known malicious IP addresses
   - Maintains a blocklist of bad actors

5. **CAPTCHA Challenges**
   - Challenges suspicious traffic
   - Reduces false positives for legitimate users

## 📁 File Structure

```
aws-waf/
├── cloudformation/
│   └── waf-bot-control.yaml    # CloudFormation template
├── deploy-waf.sh              # Deployment script
├── manage-waf.sh              # Management and monitoring script
└── README.md                  # This documentation
```

## 🚀 Quick Start

### Prerequisites
- AWS CLI configured with appropriate permissions
- CloudFront distribution ID
- AWS account with WAF permissions

### 1. Deploy WAF Bot Control

```bash
cd aws-waf
./deploy-waf.sh
```

This will:
- Create the WAF Web ACL with all rules
- Associate it with your CloudFront distribution
- Set up CloudWatch monitoring
- Create a dashboard for metrics

### 2. Monitor WAF Performance

```bash
# View metrics
./manage-waf.sh metrics

# View logs
./manage-waf.sh logs

# View WAF information
./manage-waf.sh info
```

## 📊 Monitoring and Management

### CloudWatch Dashboard
The deployment creates a CloudWatch dashboard with:
- Request counts (allowed, blocked, counted)
- Rate limiting metrics
- Rule-specific metrics
- Real-time monitoring

### Management Commands

```bash
# Show WAF metrics for last 24 hours
./manage-waf.sh metrics

# Show recent WAF logs
./manage-waf.sh logs

# Update rate limits
./manage-waf.sh rate-limits

# Add IP to blocklist
./manage-waf.sh block-ip

# Show WAF information
./manage-waf.sh info
```

## ⚙️ Configuration

### Rate Limiting
Default limits can be modified in the CloudFormation template:
- **Per Minute**: 100 requests
- **Per Hour**: 1000 requests

To update limits:
```bash
./manage-waf.sh rate-limits
```

### IP Blocking
Add malicious IPs to the blocklist:
```bash
./manage-waf.sh block-ip
```

### Custom Rules
The WAF includes 10 custom rules with priorities 1-10:

1. **AWS Managed Bot Control** (Priority 1)
2. **Rate Limiting - Per Minute** (Priority 2)
3. **Rate Limiting - Per Hour** (Priority 3)
4. **Block Suspicious User Agents** (Priority 4)
5. **Block Attack Patterns** (Priority 5)
6. **Block Known Bad IPs** (Priority 6)
7. **Allow Legitimate Bots** (Priority 7)
8. **CAPTCHA Challenge** (Priority 8)
9. **Block No User Agent** (Priority 9)
10. **Block Suspicious Headers** (Priority 10)

## 🔧 Customization

### Adding New Rules
To add custom rules, modify `waf-bot-control.yaml`:

```yaml
- Name: YourCustomRule
  Priority: 11
  Action:
    Block: {}
  Statement:
    # Your rule logic here
  VisibilityConfig:
    SampledRequestsEnabled: true
    CloudWatchMetricsEnabled: true
    MetricName: YourCustomRule
```

### Modifying Rate Limits
Update the parameters in the CloudFormation template:

```yaml
Parameters:
  RateLimitPerMinute:
    Type: Number
    Default: 100
  RateLimitPerHour:
    Type: Number
    Default: 1000
```

## 📈 Cost Optimization

### WAF Pricing
- **Web ACL**: $1.00 per month
- **Rules**: $0.60 per rule per month
- **Requests**: $0.60 per million requests
- **Bot Control**: $1.00 per million requests

### Cost Monitoring
Monitor costs through:
- AWS Cost Explorer
- CloudWatch billing alarms
- WAF usage metrics

### Optimization Tips
1. **Review Blocked Traffic**: Regularly check what's being blocked
2. **Adjust Rate Limits**: Fine-tune based on legitimate traffic patterns
3. **IP Allowlisting**: Add trusted IPs to reduce false positives
4. **Rule Optimization**: Remove unused rules to reduce costs

## 🚨 Troubleshooting

### Common Issues

#### 1. WAF Not Blocking Traffic
- Check CloudFront distribution association
- Verify rule priorities
- Check CloudWatch logs for rule matches

#### 2. False Positives
- Review blocked requests in logs
- Add legitimate IPs to allowlist
- Adjust rate limits
- Modify user agent rules

#### 3. High Costs
- Monitor request volumes
- Review rule effectiveness
- Remove unnecessary rules
- Optimize rate limits

### Debugging Commands

```bash
# Check WAF status
aws wafv2 get-web-acl --scope CLOUDFRONT --id <WAF_ID>

# View recent logs
aws logs filter-log-events --log-group-name <LOG_GROUP> --start-time <TIMESTAMP>

# Check CloudFront distribution
aws cloudfront get-distribution --id <DISTRIBUTION_ID>
```

## 🔒 Security Best Practices

1. **Regular Monitoring**: Check WAF metrics daily
2. **Log Analysis**: Review blocked requests weekly
3. **Rule Updates**: Keep custom rules updated
4. **IP Management**: Maintain clean IP blocklists
5. **Rate Tuning**: Adjust limits based on traffic patterns

## 📞 Support

For issues or questions:
1. Check CloudWatch logs first
2. Review WAF metrics dashboard
3. Consult AWS WAF documentation
4. Contact AWS support if needed

## 🔄 Updates and Maintenance

### Regular Tasks
- **Weekly**: Review blocked traffic and adjust rules
- **Monthly**: Update IP blocklists
- **Quarterly**: Review and optimize rate limits
- **Annually**: Audit WAF configuration and costs

### Updating WAF
To update the WAF configuration:
```bash
./deploy-waf.sh
```

This will update the CloudFormation stack with any changes.

---

**Note**: This WAF configuration is designed for a blog with moderate traffic. Adjust rate limits and rules based on your specific traffic patterns and security requirements.
