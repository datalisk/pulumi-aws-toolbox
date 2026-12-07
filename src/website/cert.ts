import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";

/**
 * Creates an ACM certificate (ECDSA P-256) and validates it via DNS records in the given hosted zone.
 *
 * A wildcard domain and its base domain (`*.example.com` and `example.com`) share the same validation record.
 * Listing both creates two record resources for the same DNS record; removing one of them later deletes the record.
 */
export function createCertificate(args: CreateCertificateArgs): aws.acm.CertificateValidation {
    const sans = args.subjectAlternativeNames ?? [];
    const cert = new aws.acm.Certificate(args.name, {
        region: args.region,
        domainName: args.domain,
        subjectAlternativeNames: sans,
        validationMethod: "DNS",
        keyAlgorithm: "EC_prime256v1",
    });

    // The order of domainValidationOptions is not guaranteed, so each domain looks up its own option.
    const records = [args.domain, ...sans].map((domain, i) => {
        const option = pulumi.all([cert.domainValidationOptions, domain]).apply(([options, d]) => {
            const match = options.find(o => o.domainName === d);
            if (!match) {
                throw new Error(`No DNS validation option for ${d}`);
            }
            return match;
        });

        return new aws.route53.Record(`${args.name}-validation-${i}`, {
            // ACM uses the same validation record for a domain across certificates of an account, so it may already exist.
            allowOverwrite: true,
            name: option.resourceRecordName,
            records: [option.resourceRecordValue],
            ttl: 60,
            type: option.resourceRecordType,
            zoneId: args.hostedZone.zoneId,
        }, {
            // up to 3.3.2 records were named after their domain
            aliases: [{ name: pulumi.interpolate`${args.name}-${domain}` }],
        });
    });

    return new aws.acm.CertificateValidation(args.name, {
        region: args.region,
        certificateArn: cert.arn,
        validationRecordFqdns: records.map(r => r.fqdn),
    });
}

export interface CreateCertificateArgs {
    name: string;
    domain: pulumi.Input<string>;
    hostedZone: aws.route53.Zone;
    subjectAlternativeNames?: pulumi.Input<string>[];
    region: string;
}
