export const jsx = (
  <div>
    <b>{[1].map((item) => <i key={item}>{item}</i>)}</b>
    <a href="x">link</a>
  </div>
);
export function useCopy() {
  const { t } = useTranslation();
  const { t: translate, i18n } = useTranslation("ns");
  const { i18n: instance, t: tt } = useTranslation();
  return [t("a"), translate("b"), instance, tt("c"), i18n];
}
