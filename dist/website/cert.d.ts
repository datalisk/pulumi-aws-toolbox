import * as aws from "@pulumi/aws";
import * as pulumi from "@pulumi/pulumi";
/**
 * Creates an ACM certificate (ECDSA P-384) and validates it via DNS records in the given hosted zone.
 *
 * A wildcard domain and its base domain (`*.example.com` and `example.com`) share the same validation record.
 * Listing both creates two record resources for the same DNS record; removing one of them later deletes the record.
 */
export declare function createCertificate(args: CreateCertificateArgs): aws.acm.CertificateValidation;
export interface CreateCertificateArgs {
    name: string;
    domain: pulumi.Input<string>;
    hostedZone: aws.route53.Zone;
    subjectAlternativeNames?: pulumi.Input<string>[];
    region: string;
}
